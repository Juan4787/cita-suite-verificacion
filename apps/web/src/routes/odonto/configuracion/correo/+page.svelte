<script lang="ts">
 import { enhance } from '$app/forms';
 import BackLink from '$lib/components/BackLink.svelte';
 import type { PageData } from './$types';
 import type { AppointmentEmailPreferences } from '$lib/scheduling/email-policy';
 type FormState = { success?: boolean; message?: string; values?: AppointmentEmailPreferences; expectedRevision?: number; changed?: boolean };
 let { data, form }: { data: PageData; form?: FormState | null } = $props();
 let saving = $state(false);
 const values = $derived(form?.values ?? data.policy);
 const expectedRevision = $derived(form?.expectedRevision ?? data.policy.revision);
 const changed = $derived(form?.changed ?? false);
 const status = $derived(data.status);
 // One sentence for the first fact that stops sending, in the order they must be fixed. "Listo"
 // only when every one of them holds: a verified domain alone does not send anything.
 const readiness = $derived.by((): { ok: boolean; message: string } | null => {
  if (!status) return null;
  switch (status.domainState) {
   case 'dns_pending': return { ok: false, message: 'Estamos preparando el dominio de envío del consultorio. Todavía no salen correos.' };
   case 'failed': return { ok: false, message: 'El proveedor rechazó el dominio de envío. Los correos están detenidos hasta revisarlo.' };
   case 'disabled': return { ok: false, message: 'El dominio de envío está desactivado. No salen correos.' };
   case 'verified': break;
   default: return { ok: false, message: 'Todavía no se preparó el dominio de envío de este consultorio. No salen correos.' };
  }
  if (status.paused) return { ok: false, message: 'Los envíos están en pausa por un problema con el proveedor. Se retoman solos cuando se resuelve.' };
  if (!status.producerEnabled) return { ok: false, message: 'El remitente está listo. El envío automático todavía no está activado.' };
  if (!data.policy.email_enabled) return { ok: false, message: `El remitente ${status.fromAddress} está listo, pero los envíos están apagados en las preferencias de abajo.` };
  return { ok: true, message: `Listo. Los correos salen desde ${status.fromAddress} y no reciben respuestas.` };
 });
</script>

<svelte:head><title>Correo y autogestión · Cita Suite</title></svelte:head>
<section class="ux-page mx-auto w-full max-w-5xl email-settings">
 <header>
  <BackLink href="/odonto/configuracion" label="Configuración" class="mb-5" />
  <h1 class="ux-title">Correo y autogestión</h1>
  <p class="ux-subtitle">Comprobantes, recordatorios y condiciones para cambiar un turno.</p>
 </header>
 {#if status}
  <section class="ux-card grid gap-4" aria-labelledby="email-readiness-title">
   <h2 id="email-readiness-title" class="ux-section-title">Estado del envío</h2>
   {#if readiness}<p class={readiness.ok ? 'ux-alert ux-alert-success' : 'ux-alert'} role="status" data-email-readiness>{readiness.message}</p>{/if}
   <p class="text-sm text-copy-subtle">Enviados en las últimas 24&nbsp;horas: {status.used24h}&nbsp;de&nbsp;{status.dailyLimit}.</p>
   {#if status.needsReview > 0}<p class="ux-alert" role="status">Hay {status.needsReview === 1 ? 'un correo' : `${status.needsReview} correos`} en comprobación. Se revisa en el detalle de cada turno.</p>{/if}
   {#if status.failed7d > 0}<p class="text-sm text-copy-subtle">Correos sin entregar en los últimos 7 días: {status.failed7d}.</p>{/if}
  </section>
 {:else if !data.policy.sender_verified}
  <p class="ux-alert" role="status">Falta completar el remitente del consultorio. Mientras tanto, no se enviarán correos.</p>
 {/if}
 {#if form?.message}
  <div class={form.success ? 'ux-alert ux-alert-success' : 'ux-alert'} role="status">
   <p>{form.message}</p>
   {#if changed}<a class="underline" href="/odonto/configuracion/correo">Recargar configuración</a>{/if}
  </div>
 {/if}
 <form method="post" action="?/save" class="ux-card grid gap-8" use:enhance={() => {
  saving = true;
  return async ({ update }) => { try { await update({ reset: false }); } finally { saving = false; } };
 }}>
  <input type="hidden" name="expected_revision" value={expectedRevision} />
  <fieldset disabled={saving || data.demo}>
   <legend class="ux-section-title mb-4">Correo del paciente</legend>
   <div class="grid gap-4">
   <label class="ux-choice flex items-start gap-3 px-4 py-3">
    <input class="accent-check-accent-600 mt-1" type="checkbox" name="email_enabled" value="true" checked={values.email_enabled} />
    <span><strong>Enviar comprobantes y recordatorios por email</strong><span class="mt-1 block text-sm text-fg-70">Los recordatorios se envían 72 y 24&nbsp;horas antes del turno, y el aviso de seña por vencer según la configuración de Señas.</span></span>
   </label>
   <label class="ux-choice flex items-start gap-3 px-4 py-3">
    <input class="accent-check-accent-600 mt-1" type="checkbox" name="require_email" value="true" checked={values.require_email} />
    <span><strong>Pedir email obligatorio al reservar online</strong><span class="mt-1 block text-sm text-fg-70">{data.policy.sender_verified ? 'Esta opción funciona aunque apagues los envíos. Recepción puede continuar sin email después de confirmar el aviso.' : 'Esta opción empieza a exigir email al reservar recién cuando el remitente del consultorio está listo. Recepción puede continuar sin email después de confirmar el aviso.'}</span></span>
   </label>
   </div>
  </fieldset>
  <fieldset disabled={saving || data.demo}>
   <legend class="ux-section-title mb-4">Botones en los correos</legend>
   <div class="grid gap-4">
   <p class="text-sm text-copy-subtle">Se muestran cuando el turno permite esa acción y todavía está fuera del límite de autogestión. El comprobante de cancelación no incluye ninguno de estos botones.</p>
   <label class="ux-choice flex items-center gap-3 px-4 py-3"><input class="accent-check-accent-600" type="checkbox" name="show_cancel" value="true" checked={values.show_cancel} /><span>Mostrar Cancelar</span></label>
   <label class="ux-choice flex items-center gap-3 px-4 py-3"><input class="accent-check-accent-600" type="checkbox" name="show_reschedule" value="true" checked={values.show_reschedule} /><span>Mostrar Reprogramar</span></label>
   </div>
  </fieldset>
  <fieldset disabled={saving || data.demo}>
   <legend class="ux-section-title mb-4">Límite para cancelar o reprogramar</legend>
   <div class="grid gap-4">
   <p class="text-sm text-copy-subtle">Definí hasta cuántas horas antes del turno el paciente puede cancelar o reprogramar por su cuenta. Confirmar asistencia y los cambios que hace el consultorio siguen disponibles siempre.</p>
   <label class="grid gap-2">
    <span class="ux-label">Horas antes del turno (opcional)</span>
    <input
     type="text"
     inputmode="numeric"
     name="self_management_cutoff_hours"
     value={values.self_management_cutoff_hours ?? ''}
     placeholder="48"
     class="ux-input max-w-44"
    />
    <span class="text-xs text-copy-subtle">Entre 1 y 720&nbsp;horas. Si lo dejás vacío, el paciente puede cancelar o reprogramar hasta que empiece el turno.</span>
   </label>
   </div>
  </fieldset>
  <fieldset disabled={saving || data.demo}>
   <legend class="ux-section-title mb-4">Seña al reprogramar</legend>
   <div class="grid gap-4">
   {#if data.depositCreditCutoffHours}
    {#if values.require_deposit_on_reschedule}<input type="hidden" name="require_deposit_on_reschedule" value="true" />{/if}
    <input type="hidden" name="previous_deposit_disposition" value={values.previous_deposit_disposition} />
    <div class="ux-soft-card grid gap-2 p-4 text-sm text-fg-70" data-p4-reschedule-rule>
     <p class="font-semibold text-fg">
      Rige la regla por horas configurada en Señas ({data.depositCreditCutoffHours}&nbsp;{data.depositCreditCutoffHours === 1 ? 'hora' : 'horas'}).
     </p>
     <p>
      Si se reprograma o cancela con {data.depositCreditCutoffHours}&nbsp;{data.depositCreditCutoffHours === 1 ? 'hora' : 'horas'} o más de anticipación, la seña pagada queda a cuenta sin pedir otra seña. Con menos tiempo, la seña se pierde (salvo excepción del consultorio o fuerza mayor).
     </p>
     <p>
      <a href="/odonto/configuracion/senas" class="font-semibold underline">Cambiar en Configuración → Señas</a>
     </p>
    </div>
   {:else}
    <p class="text-sm text-copy-subtle">Estas condiciones se informan en las nuevas reservas. Cada turno conserva las que aceptó. Los cambios de horario hechos por el consultorio conservan el dinero aplicable.</p>
    <label class="ux-choice flex items-start gap-3 px-4 py-3">
     <input class="accent-check-accent-600 mt-1" type="checkbox" name="require_deposit_on_reschedule" value="true" checked={values.require_deposit_on_reschedule} />
     <span>Pedir una nueva seña si el paciente cambia el horario de un turno que exige seña</span>
    </label>
    <fieldset>
     <legend class="ux-label mb-3">¿Qué pasa con la seña anterior?</legend>
     <div class="grid gap-3">
     <label class="ux-choice flex items-start gap-3 px-4 py-3">
      <input class="accent-check-accent-600 mt-1" type="radio" name="previous_deposit_disposition" value="forfeit" checked={values.previous_deposit_disposition === 'forfeit'} required />
      <span>Deja de aplicarse al precio de la consulta cuando el paciente confirma el cambio</span>
     </label>
     <label class="ux-choice flex items-start gap-3 px-4 py-3">
      <input class="accent-check-accent-600 mt-1" type="radio" name="previous_deposit_disposition" value="credit" checked={values.previous_deposit_disposition === 'credit'} />
      <span>Se conserva a cuenta del precio de la consulta</span>
     </label>
     </div>
    </fieldset>
   {/if}
   </div>
  </fieldset>
  <div><button class="ux-btn-primary" disabled={saving || data.demo || changed}>{saving ? 'Guardando…' : 'Guardar preferencias'}</button></div>
 </form>
</section>
<style>
 .email-settings :global(.ux-choice span) { min-width: 0; overflow-wrap: anywhere; }
</style>
