<script lang="ts">
  import { styledSelect } from "$lib/ui/styled-controls";
  import {
    BOOKING_OPTION_NOTES_MAX,
    BOOKING_OPTION_NOTE_TEXT_MAX,
    type BookingIntakeField,
    type BookingOptionNote,
  } from "@cita-suite/shared/booking-integration";
  let { field, onchange }: {
    field: BookingIntakeField;
    onchange: (changes: Partial<BookingIntakeField>) => void;
  } = $props();
  function changeKind(kind: BookingIntakeField["kind"]) {
    onchange({
      kind,
      options: kind === "choice" ? [] : undefined,
      optionNotes: undefined,
      maxLength: kind === "text" ? 500 : kind === "textarea" ? 2000 : undefined,
    });
  }
  // Indicaciones por opción (decisión de Juan del 1 de diciembre de 2026): el paciente ve en su turno
  // sólo las de la opción que eligió. Una lista vacía no se guarda: la base exige al menos una.
  const notes = (): BookingOptionNote[] => field.optionNotes ?? [];
  const withNotes = (next: BookingOptionNote[]) => (next.length ? next : undefined);
  function setNotes(next: BookingOptionNote[]) {
    onchange({ optionNotes: withNotes(next) });
  }
  function addNote() {
    setNotes([...notes(), { text: "", options: [] }]);
  }
  function updateNote(index: number, changes: Partial<BookingOptionNote>) {
    setNotes(notes().map((note, at) => (at === index ? { ...note, ...changes } : note)));
  }
  function toggleNoteOption(index: number, option: string, checked: boolean) {
    const note = notes()[index];
    updateNote(index, {
      options: checked
        ? (field.options ?? []).filter((item) => item === option || note.options.includes(item))
        : note.options.filter((item) => item !== option),
    });
  }
  function removeNote(index: number) {
    setNotes(notes().filter((_, at) => at !== index));
  }
  function changeOptions(options: string[]) {
    // Una opción que se borra o se renombra deja de estar en las indicaciones que la nombraban.
    onchange({
      options,
      optionNotes: withNotes(
        notes().map((note) => ({ ...note, options: note.options.filter((option) => options.includes(option)) })),
      ),
    });
  }
</script>

<div class="grid gap-4 sm:grid-cols-2">
  <label class="sm:col-span-2"
    ><span class="ux-label">Texto de la pregunta</span><input
      class="ux-input mt-2"
      required
      maxlength="120"
      value={field.label}
      oninput={(event) => onchange({ label: event.currentTarget.value })}
    /></label
  >
  <label class="sm:col-span-2"
    ><span class="ux-label"
      >Texto de ayuda <span class="text-fg-65">(opcional)</span></span
    ><input
      class="ux-input mt-2"
      maxlength="300"
      placeholder="Aclaración breve debajo de la pregunta"
      value={field.help ?? ""}
      oninput={(event) => {
        const next = event.currentTarget.value;
        onchange({ help: next.trim() ? next : undefined });
      }}
    /></label
  >
  <label
    ><span class="ux-label">Respuesta</span><select
      use:styledSelect={field.kind}
      aria-label="Respuesta"
      class="ux-select mt-2"
      value={field.kind}
      disabled={field.patientField === "age" ||
        field.patientField === "birth_date"}
      onchange={(event) =>
        changeKind(event.currentTarget.value as BookingIntakeField["kind"])}
      ><option value="text">Texto corto</option><option value="textarea"
        >Texto largo</option
      ><option value="choice">Elegir una opción</option
      >{#if !field.patientField || field.patientField === "custom"}<option
          value="boolean">Sí o no</option
        >{/if}</select
    ></label
  >
  {#if field.kind === "choice"}<label class="sm:col-span-2"
      ><span class="ux-label">Opciones de respuesta</span><textarea
        class="ux-textarea mt-2"
        rows="3"
        required
        placeholder="Una opción por línea"
        value={field.options?.join("\n") ?? ""}
        oninput={(event) =>
          changeOptions(
            event.currentTarget.value
              .split("\n")
              .map((value) => value.trim())
              .filter(Boolean),
          )}
      ></textarea></label
    >{#if (field.options?.length ?? 0) > 0}<div class="sm:col-span-2" data-option-notes>
        <p class="ux-label">
          Indicaciones según la respuesta <span class="text-fg-65">(opcional)</span>
        </p>
        <p class="mt-1 text-sm text-fg-70">
          En la página de su turno, el paciente ve sólo las indicaciones de la opción que eligió. Por ejemplo, qué traer según su obra social.
        </p>
        {#each notes() as note, index (index)}<fieldset class="mt-4 rounded-2xl border border-line p-4" data-option-note>
            <legend class="px-1 text-sm font-semibold">Indicación {index + 1}</legend>
            <label class="block"
              ><span class="ux-label">Texto</span><textarea
                class="ux-textarea mt-2"
                rows="2"
                required
                maxlength={BOOKING_OPTION_NOTE_TEXT_MAX}
                value={note.text}
                oninput={(event) => updateNote(index, { text: event.currentTarget.value })}
              ></textarea></label
            >
            <p class="mt-3 text-sm font-semibold">Aplica a</p>
            <div class="mt-1 grid gap-x-4 sm:grid-cols-2">
              {#each field.options ?? [] as option (option)}<label class="flex min-h-11 items-center gap-3"
                  ><input
                    type="checkbox"
                    checked={note.options.includes(option)}
                    onchange={(event) => toggleNoteOption(index, option, event.currentTarget.checked)}
                  /><span>{option}</span></label
                >{/each}
            </div>
            {#if note.options.length === 0}<p class="mt-2 text-sm text-warning-100" data-note-needs-option>
                Elegí al menos una opción.
              </p>{/if}
            <button
              type="button"
              class="mt-3 min-h-11 text-sm underline underline-offset-4"
              onclick={() => removeNote(index)}>Quitar indicación</button
            >
          </fieldset>{/each}
        <button
          type="button"
          class="ux-btn-secondary mt-4"
          disabled={notes().length >= BOOKING_OPTION_NOTES_MAX}
          onclick={addNote}>Agregar indicación</button
        >
      </div>{/if}{:else if field.kind === "text" || field.kind === "textarea"}<label
      ><span class="ux-label">Límite de caracteres</span><input
        class="ux-input mt-2"
        type="number"
        min="1"
        max="2000"
        required
        value={field.maxLength}
        oninput={(event) =>
          onchange({ maxLength: event.currentTarget.valueAsNumber })}
      /></label
    >{/if}
</div>
