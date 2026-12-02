import "@testing-library/jest-dom/vitest";
import { afterEach, it, expect, vi } from "vitest";
import {
  cleanup,
  render,
  screen,
  fireEvent,
  within,
  waitFor,
} from "@testing-library/svelte";
vi.mock("$app/forms", () => ({ enhance: () => ({ destroy() {} }) }));
vi.mock("$app/navigation", () => ({ beforeNavigate: vi.fn() }));
import ProfessionalBookingFormEditor from "./ProfessionalBookingFormEditor.svelte";
afterEach(cleanup);
const professional = { id: "professional", name: "Profesional sintético" };
function payload() {
  return JSON.parse(
    document.querySelector<HTMLInputElement>('[name="fields"]')!.value,
  );
}
it("lets the professional request a standard clinical datum without choosing storage mappings", async () => {
  render(ProfessionalBookingFormEditor, { professional, configuration: null });
  const medication = screen.getByRole("checkbox", {
    name: "Medicación actual",
  });
  await waitFor(() => expect(medication).toBeEnabled());
  await fireEvent.click(medication);
  const row = medication.closest(".question-row")!;
  await fireEvent.click(
    within(row as HTMLElement).getByRole("checkbox", {
      name: "Obligatorio",
    }),
  );
  expect(payload()).toEqual([
    expect.objectContaining({
      patientField: "medication",
      required: true,
      kind: "textarea",
    }),
  ]);
  expect(
    screen.queryByText("Profesional del formulario"),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByText("Guardar en el perfil como"),
  ).not.toBeInTheDocument();
});
it("keeps configured question identifiers and help text intact", async () => {
  const fields = [
    {
      id: "known",
      label: "Medicación indicada",
      kind: "textarea",
      maxLength: 900,
      required: false,
      patientField: "medication",
      help: "Texto configurado",
    },
  ];
  render(ProfessionalBookingFormEditor, {
    professional,
    configuration: { revision: 7, fields: fields as any },
  });
  expect(payload()).toEqual(fields);
  expect(
    document.querySelector<HTMLInputElement>('[name="revision"]')!.value,
  ).toBe("7");
  const helpInput = screen.getByLabelText(/Texto de ayuda/i);
  expect(helpInput).toHaveValue("Texto configurado");
  await fireEvent.input(helpInput, { target: { value: "Traé los últimos análisis" } });
  expect(payload()[0].help).toBe("Traé los últimos análisis");
  await fireEvent.input(helpInput, { target: { value: "   " } });
  expect(payload()[0].help).toBeUndefined();
});
it("retains edits and their old revision if another person changes the configuration", async () => {
  const rendered = render(ProfessionalBookingFormEditor, {
    professional,
    configuration: { revision: 3, fields: [] },
  });
  const allergies = screen.getByRole("checkbox", {
    name: "Alergias",
  });
  await waitFor(() => expect(allergies).toBeEnabled());
  await fireEvent.click(allergies);
  await rendered.rerender({
    professional,
    configuration: { revision: 4, fields: [] },
  });
  expect(payload()).toHaveLength(1);
  expect(payload()[0].patientField).toBe("allergies");
  expect(
    document.querySelector<HTMLInputElement>('[name="revision"]')!.value,
  ).toBe("3");
});
it("edits an additional question with options and can remove it", async () => {
  render(ProfessionalBookingFormEditor, { professional, configuration: null });
  const add = screen.getByRole("button", { name: "Agregar pregunta" });
  await waitFor(() => expect(add).toBeEnabled());
  await fireEvent.click(add);
  await fireEvent.input(screen.getByLabelText("Texto de la pregunta"), {
    target: { value: "¿Cómo preferís que te contacten?" },
  });
  await fireEvent.click(screen.getByRole("combobox", { name: "Respuesta" }));
  await fireEvent.click(
    screen.getByRole("option", { name: "Elegir una opción" }),
  );
  await fireEvent.input(screen.getByLabelText("Opciones de respuesta"), {
    target: { value: "Teléfono\nCorreo" },
  });
  expect(payload()[0]).toMatchObject({
    patientField: "custom",
    kind: "choice",
    options: ["Teléfono", "Correo"],
  });
  await fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
  expect(payload()).toEqual([]);
});

// Indicaciones por opción (decisión de Juan del 1 de diciembre de 2026): el profesional carga qué traer
// según la obra social y el paciente ve sólo lo de la suya.
const insuranceConfiguration = (optionNotes?: Array<{ text: string; options: string[] }>) => ({
  revision: 1,
  fields: [
    {
      id: "q_insurance",
      label: "Obra social",
      kind: "choice" as const,
      required: true,
      patientField: "insurance" as const,
      options: ["Particular", "IAPOS", "Sancor"],
      ...(optionNotes ? { optionNotes } : {}),
    },
  ],
});
it("agrega una indicación, la asigna a opciones y la guarda con la pregunta", async () => {
  render(ProfessionalBookingFormEditor, { professional, configuration: insuranceConfiguration() });
  const add = await screen.findByRole("button", { name: "Agregar indicación" });
  await waitFor(() => expect(add).toBeEnabled());
  await fireEvent.click(add);
  const note = document.querySelector<HTMLElement>("[data-option-note]")!;
  await fireEvent.input(within(note).getByRole("textbox", { name: "Texto" }), {
    target: { value: "Credencial y número de afiliado." },
  });
  expect(screen.getByRole("button", { name: "Guardar preguntas" })).toBeDisabled();
  expect(document.querySelector("[data-notes-incomplete]")).toHaveTextContent(
    "Cada indicación necesita un texto y al menos una opción.",
  );
  await fireEvent.click(within(note).getByRole("checkbox", { name: "Sancor" }));
  await fireEvent.click(within(note).getByRole("checkbox", { name: "IAPOS" }));
  expect(payload()[0].optionNotes).toEqual([
    { text: "Credencial y número de afiliado.", options: ["IAPOS", "Sancor"] },
  ]);
  expect(screen.getByRole("button", { name: "Guardar preguntas" })).toBeEnabled();
});
it("al borrar una opción la quita de sus indicaciones, y quitar la última indicación no deja una lista vacía", async () => {
  render(ProfessionalBookingFormEditor, {
    professional,
    configuration: insuranceConfiguration([{ text: "Token.", options: ["Sancor"] }]),
  });
  const options = await screen.findByPlaceholderText("Una opción por línea");
  await fireEvent.input(options, { target: { value: "Particular\nIAPOS" } });
  expect(payload()[0].optionNotes).toEqual([{ text: "Token.", options: [] }]);
  expect(document.querySelector("[data-note-needs-option]")).toBeInTheDocument();
  await fireEvent.click(screen.getByRole("button", { name: "Quitar indicación" }));
  expect(payload()[0]).not.toHaveProperty("optionNotes");
});
it("al pasar la pregunta a texto descarta sus indicaciones", async () => {
  render(ProfessionalBookingFormEditor, {
    professional,
    configuration: insuranceConfiguration([{ text: "Token.", options: ["Sancor"] }]),
  });
  // El selector visible es un botón estilizado; el cambio llega por el selector nativo que tiene detrás.
  await screen.findByRole("combobox", { name: "Respuesta" });
  const kind = document.querySelector<HTMLSelectElement>('select[aria-label="Respuesta"]')!;
  await fireEvent.change(kind, { target: { value: "text" } });
  expect(payload()[0]).not.toHaveProperty("optionNotes");
  expect(payload()[0].kind).toBe("text");
});
