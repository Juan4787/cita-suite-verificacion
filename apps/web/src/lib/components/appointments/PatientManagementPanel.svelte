<script lang="ts">
 import { enhance } from '$app/forms';
 import { goto } from '$app/navigation';
 import type { SubmitFunction } from '@sveltejs/kit';
 import PublicBookingDates from '$lib/booking/PublicBookingDates.svelte';
 import { formatDuration, formatInTimeZone } from '$lib/utils/format';
 import { formatPhoneForDisplay } from '$lib/utils/phone';
 import { revealNotice } from '$lib/ui/reveal-notice';
 import { describeDepositDeadline } from '$lib/scheduling/deposits';
 import { buildSelfManagementCutoffNotice } from '$lib/scheduling/email-policy';
 import { comparePriceQuotes, formatQuotedPriceSummary, quotedPriceEstimateNotice } from '$lib/booking/pricing';
 import { formatDepositMoney } from '$lib/scheduling/reschedule-terms';
 import { whatsappHrefFor } from '$lib/device';
 import type { BookingQuery } from '$lib/scheduling/booking-view';
 import type { PatientManagementPanelData, PatientManagementFeedback } from '$lib/scheduling/patient-management-page';
 let {
  context,
  feedback,
  isCancelled = false
 }: {
  context: PatientManagementPanelData;
  feedback?: PatientManagementFeedback | null;
  isCancelled?: boolean;
 } = $props();
 let busy = $state(false);
 let visibleDayCount = $state(6);
 $effect(() => {
  context.date;
  context.datesFrom;
  context.mode;
  visibleDayCount = 6;
 });
 let transportFeedback = $state<PatientManagementFeedback | null>(null);
 const panelFeedback = $derived(feedback?.action === 'report_deposit_payment' ? undefined : feedback);
 const outcome = $derived(transportFeedback ?? panelFeedback);
 let responseElement = $state<HTMLParagraphElement | null>(null);
 $effect(() => { if (outcome?.message) revealNotice(responseElement); });
 const progressive: SubmitFunction = ({ action, formData, cancel }) => {
  if (busy) { cancel(); return; }
  busy = true;
  transportFeedback = null;
  const submittedAction = (['cancel', 'reschedule'] as const).find(candidate => action.searchParams.has(`/${candidate}`));
  const submitted = Object.fromEntries([...formData].flatMap(([key, value]) => typeof value === 'string' ? [[key, value]] : []));
  const preserveRequest = (message: string) => {
   transportFeedback = { message, action: submittedAction, submitted, retrySameOperation: !!submittedAction };
  };
  return async ({ result, update }) => {
   try {
    if (result.type === 'error') {
     preserveRequest('No pudimos comprobar el resultado. Revisá el turno o volvé a comprobar la misma acción.');
     return;
    }
    if (
     result.type === 'failure' &&
     submittedAction === 'reschedule' &&
     result.data &&
     result.data.reloadRescheduleDays === true
    ) {
     transportFeedback = {
      success: false,
      action: 'reschedule',
      message:
       typeof result.data.message === 'string'
        ? result.data.message
        : 'Ese horario ya no está disponible. Elegí otro de la lista; tu turno actual se conserva.',
      reloadRescheduleDays: true
     };
     await goto(rescheduleUrl, { invalidateAll: true });
     return;
    }
    await update({ reset: false });
   } catch {
    preserveRequest('No pudimos actualizar el turno. Comprobá la misma acción para conocer el resultado.');
   } finally { busy = false; }
  };
 };
 const mode = $derived(outcome?.success ? 'overview' : context.mode);
 const terms = $derived(context.financialTerms);
 const fields = $derived({ operation_id: context.operationId, expected_revision: context.revision });
 const cancelUrl = $derived(`${context.url}?accion=cancelar`);
 const rescheduleUrl = $derived(`${context.url}?accion=reprogramar`);
 const rescheduleQueryFor = (params: BookingQuery) => {
  const search = new URLSearchParams();
  search.set('accion', 'reprogramar');
  const nextDatesFrom = params.dates_from !== undefined ? params.dates_from : (context.datesFrom ?? '');
  if (nextDatesFrom) search.set('dates_from', nextDatesFrom);
  const nextDate = params.date !== undefined ? params.date : context.date;
  if (nextDate) search.set('fecha', nextDate);
  const nextSlot = params.slot !== undefined ? params.slot : '';
  if (nextSlot) search.set('horario', nextSlot);
  return `${context.url}?${search.toString()}`;
 };
 const slotUrl = (startsAt: string) => rescheduleQueryFor({ date: context.date, slot: startsAt });
 const selectedDateLabel = $derived.by(() => {
  if (!context.date) return '';
  const formatter = new Intl.DateTimeFormat('es-AR', {
   timeZone: 'UTC',
   weekday: 'long',
   day: 'numeric',
   month: 'long'
  });
  return formatter
   .format(new Date(`${context.date}T12:00:00.000Z`))
   .replace(',', '')
   .replace(/^./, (letter) => letter.toUpperCase())
   .replace(/(\d+) de (\S+)$/, '$1\u00a0de $2');
 });
 const rescheduleDays = $derived(context.days ?? []);
 const positive = (value: string) => BigInt(value) > 0n;
 const depositCreditCutoffHours = $derived(context.depositCreditCutoffHours ?? null);
 const hoursUntilStart = $derived((Date.parse(context.startsAt) - Date.parse(context.now)) / 3_600_000);
 const cancelCutoffInTime = $derived(
  depositCreditCutoffHours !== null && hoursUntilStart >= depositCreditCutoffHours
 );
 const cancelCutoffHoursLabel = $derived(
  depositCreditCutoffHours === 1 ? '1\u00a0hora' : `${depositCreditCutoffHours}\u00a0horas`
 );
 const cutoffClosedNotice = $derived(
  context.selfManagementWindowClosed
   ? buildSelfManagementCutoffNotice({
      startsAt: context.startsAt,
      cutoffHours: context.selfManagementCutoffHours ?? null,
      timezone: context.timezone,
      now: new Date(context.now),
      context: 'window_closed',
      hasWhatsApp: Boolean(context.practiceWhatsApp)
     })
   : null
 );
 const rescheduleTargetCutoffNotice = $derived(
  context.selectedStart && context.selfManagementCutoffHours
   ? buildSelfManagementCutoffNotice({
      startsAt: context.selectedStart,
      cutoffHours: context.selfManagementCutoffHours,
      timezone: context.timezone,
      now: new Date(context.now),
      context: 'reschedule_target'
     })
   : null
 );
 const reschedulePriceComparison = $derived(
  comparePriceQuotes(context.currentPriceQuote, context.reschedulePriceQuote)
 );
 const rescheduleDepositDeadline = $derived(
  terms?.required && terms.amount && terms.due_at
   ? describeDepositDeadline(
      { amount: Number(terms.amount), dueAt: terms.due_at, autoCancel: terms.auto_cancel },
      context.timezone,
      new Date(context.now)
     )
   : null
 );
 const whatsappContactHref = $derived(
  context.practiceWhatsApp
   ? whatsappHrefFor(
      context.device ?? 'unknown',
      context.practiceWhatsApp.whatsappUrl,
      context.practiceWhatsApp.whatsappWebUrl
     )
   : null
 );
 const practiceTelHref = $derived(
  context.practicePhone ? `tel:${context.practicePhone.replace(/[^\d+]/g, '')}` : null
 );
 const hasUnresolvedAmount = $derived(positive(context.financialSummary.unresolvedAmount));
 const hasForfeitedAmount = $derived(positive(context.financialSummary.forfeitedAmount));
 const hasRetryBlock = $derived(Boolean(outcome?.submitted && !outcome.success && !outcome.reloadRescheduleDays));
 const isCancelledOverview = $derived(
  isCancelled && !(mode === 'cancel' && context.canCancel) && !(mode === 'reschedule' && context.canReschedule)
 );
 const showPanel = $derived(
  !isCancelledOverview || Boolean(outcome?.message) || hasRetryBlock || hasUnresolvedAmount || hasForfeitedAmount
 );
 const hasFollowingAfterMessage = $derived(
  !isCancelledOverview || hasRetryBlock || hasUnresolvedAmount || hasForfeitedAmount
 );
 const hasPrecedingBeforeUnresolved = $derived(!isCancelledOverview || Boolean(outcome?.message) || hasRetryBlock);
 const hasPrecedingBeforeForfeited = $derived(hasPrecedingBeforeUnresolved || hasUnresolvedAmount);
</script>

{#snippet hiddenFields(values: Record<string, string>)}
 {#each Object.entries(values) as [name, value] (name)}<input type="hidden" {name} {value} />{/each}
{/snippet}

{#if showPanel}
<section class="ux-card mt-5" aria-label="Gestión de tu turno" aria-busy={busy}>
 {#if outcome?.message}
  <p bind:this={responseElement} tabindex="-1" role={outcome.success ? 'status' : 'alert'} class={outcome.success ? `ux-alert ux-alert-success bk-success-text bk-success-fill bk-success-line${hasFollowingAfterMessage ? ' mb-4' : ''}` : `ux-alert bk-error-text bk-error-fill bk-error-line${hasFollowingAfterMessage ? ' mb-4' : ''}`}>{outcome.message}</p>
 {/if}

 {#if outcome?.submitted && !outcome.success && !outcome.reloadRescheduleDays}
  <a class="ux-btn-secondary" href={context.url}>Revisar el turno</a>
  {#if outcome.retrySameOperation && outcome.action}
   <form method="POST" action={`?/${outcome.action}`} class="mt-4" use:enhance={progressive}>
    {@render hiddenFields(outcome.submitted)}
    <button class="ux-btn-primary w-full" disabled={busy}>{busy ? 'Reintentando…' : 'Reintentar la misma acción'}</button>
   </form>
  {/if}
 {:else if mode === 'cancel' && context.canCancel}
  <h2 class="ux-section-title">¿Querés cancelar este turno?</h2>
  <p class="mt-3 font-bold text-fg bk-text">{formatInTimeZone(context.startsAt, context.timezone, new Date(context.now)).full}</p>
  <p class="mt-3 text-fg-65 bk-muted">Se liberará ese horario.</p>
  {#if positive(context.financialSummary.appliedAmount) && depositCreditCutoffHours !== null}
   {#if cancelCutoffInTime}
    <p class="mt-3 text-fg bk-text" data-cancel-deposit-outcome-preview>Tu seña de {formatDepositMoney(context.financialSummary.appliedAmount)} quedará a cuenta para un próximo turno porque cancelás con {cancelCutoffHoursLabel} o más de anticipación. La cancelación no hace una devolución automática.</p>
   {:else}
    <p class="ux-alert ux-alert-warning mt-3" data-cancel-deposit-outcome-preview>Si cancelás con menos de {cancelCutoffHoursLabel} de anticipación, la seña de {formatDepositMoney(context.financialSummary.appliedAmount)} se pierde. La cancelación no hace una devolución automática.</p>
   {/if}
  {:else if positive(context.financialSummary.appliedAmount) || positive(context.financialSummary.unresolvedAmount)}<p class="mt-3 text-fg-65 bk-muted">El consultorio resolverá con vos el dinero registrado. La cancelación no hace una devolución automática.</p>{/if}
  <form method="POST" action="?/cancel" class="mt-5" use:enhance={progressive}>
   {@render hiddenFields(fields)}
   <input type="hidden" name="confirm_cancel" value="true" />
   <button class="ux-btn-danger w-full" disabled={busy}>{busy ? 'Cancelando…' : 'Sí, cancelar turno'}</button>
  </form>
  <a class="ux-btn-secondary mt-3 w-full" href={context.url}>Conservar mi turno</a>
  {#if context.canReschedule}<p class="mt-4 text-center text-sm"><a class="ux-link" href={rescheduleUrl}>Prefiero reprogramar</a></p>{/if}
 {:else if mode === 'reschedule' && context.canReschedule}
  <h2 class="ux-section-title">¿Querés reprogramar este turno?</h2>
  <p class="mt-3 text-fg-65 bk-muted">Hasta confirmar, conservás tu turno del {formatInTimeZone(context.startsAt, context.timezone, new Date(context.now)).full}.</p>
  {#if context.unavailableMessage}<p class="ux-alert mt-4" role="status">{context.unavailableMessage}</p>{/if}
  {#if !context.date}
   {#if rescheduleDays.length > 0 || context.dateWindow}
    <PublicBookingDates
     embedded={true}
     days={rescheduleDays}
     dateWindow={context.dateWindow}
     queryFor={rescheduleQueryFor}
     showChangeAlternative={false}
     emptyDescription={context.dateWindow?.nextFromDate
      ? 'Probá con las siguientes fechas.'
      : 'No hay otros horarios disponibles online en este momento. Tu turno actual se conserva.'}
     navLabel="Otras fechas para reprogramar"
     bind:visibleDayCount
    />
   {/if}
  {:else}
   <div class="ux-soft-card mt-5 flex flex-col items-start gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3" data-reschedule-selected-day>
    <div class="min-w-0">
     <p class="text-sm font-bold text-fg-55 bk-muted">Día elegido</p>
     <p class="mt-0.5 font-bold text-fg bk-text">{selectedDateLabel}</p>
    </div>
    <a class="ux-btn-secondary shrink-0 px-3 py-2 text-sm" data-sveltekit-noscroll href={rescheduleQueryFor({ date: '', slot: '' })}>Cambiar</a>
   </div>
   {#if context.slots.length}
    <h3 class="mt-5 text-lg font-bold text-fg bk-text">Elegí un horario</h3>
    <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label="Horarios disponibles">
     {#each context.slots as slot (slot.starts_at)}
      {@const slotLabels = formatInTimeZone(slot.starts_at, context.timezone, new Date(context.now))}
      <a
       data-sveltekit-noscroll
       class={context.selectedStart === slot.starts_at ? 'ux-btn-primary text-center' : 'ux-btn-secondary text-center'}
       href={slotUrl(slot.starts_at)}
       aria-current={context.selectedStart === slot.starts_at ? 'true' : undefined}
       aria-label={slotLabels.full}
      >
       {slotLabels.timeLabel}
      </a>
     {/each}
    </div>
   {:else}
    <div class="ux-empty mt-4">
     <p class="font-bold text-fg-80 bk-muted">No quedan horarios disponibles para ese día. Tu turno actual se conserva.</p>
     <a class="ux-btn-secondary mt-3 w-full" href={rescheduleUrl}>Ver días disponibles</a>
    </div>
   {/if}
   {#if context.selectedStart && terms && context.availabilityRevision !== null}
    <div class="mt-6 border-t border-line pt-5 bk-line">
     <h3 class="ux-section-title">Revisá el cambio antes de confirmar</h3>
     <p class="mt-3 font-bold text-fg bk-text">Nuevo turno: {formatInTimeZone(context.selectedStart, context.timezone, new Date(context.now)).full}</p>
     {#if context.durationMinutes !== null}<p class="mt-2 text-fg-65 bk-muted">Duración vigente: {formatDuration(context.durationMinutes)}.</p>{/if}
     {#if reschedulePriceComparison}
      {@const currentSummary = reschedulePriceComparison.current ? formatQuotedPriceSummary(reschedulePriceComparison.current) : null}
      {@const targetSummary = reschedulePriceComparison.target ? formatQuotedPriceSummary(reschedulePriceComparison.target) : null}
      {@const targetEstimateNotice = quotedPriceEstimateNotice(reschedulePriceComparison.target, 'booking')}
      <div class="mt-3 rounded-xl border border-line bg-fill-04 p-3 text-sm bk-line" data-reschedule-price-comparison>
       <p class="font-bold text-fg bk-text">
        {reschedulePriceComparison.changed
         ? 'Arancel según la nueva fecha'
         : 'Arancel del turno (se mantiene igual)'}
       </p>
       {#if currentSummary}
        <div class="mt-2">
         <p class="text-sm font-semibold text-fg-65 bk-muted">Turno actual</p>
         {#if currentSummary.hasInsurance}
          <p class="mt-0.5 font-semibold text-fg bk-text">{currentSummary.insuranceLine}</p>
          <p class="font-semibold text-fg bk-text">{currentSummary.particularLine}</p>
         {:else}
          <p class="mt-0.5 font-semibold text-fg bk-text">{currentSummary.particularLine}</p>
         {/if}
        </div>
       {/if}
       {#if targetSummary}
        <div class="mt-2">
         <p class="text-sm font-semibold text-fg-65 bk-muted">Nueva fecha</p>
         {#if targetSummary.hasInsurance}
          <p class="mt-0.5 font-semibold text-fg bk-text">{targetSummary.insuranceLine}</p>
          <p class="font-semibold text-fg bk-text">{targetSummary.particularLine}</p>
         {:else}
          <p class="mt-0.5 font-semibold text-fg bk-text">{targetSummary.particularLine}</p>
         {/if}
        </div>
       {/if}
       {#if targetEstimateNotice}
        <p class="mt-1.5 text-sm text-fg-65 bk-muted">{targetEstimateNotice}</p>
       {/if}
      </div>
     {/if}
     {#if positive(terms.forfeit_amount)}<p class="mt-3 text-fg bk-text">La seña anterior de {formatDepositMoney(terms.forfeit_amount)} dejará de aplicarse al precio de esta consulta al confirmar el cambio. El pago queda registrado.</p>{/if}
     {#if positive(terms.credit_amount)}<p class="mt-3 text-fg bk-text">Anticipos registrados que seguirán a cuenta: {formatDepositMoney(terms.credit_amount)}.</p>{/if}
     {#if terms.required && terms.amount}
      <p class="mt-3 font-bold text-fg bk-text">{terms.kind === 'reuse_pending' ? 'La seña pendiente se conserva' : 'Nueva seña pendiente'}: {formatDepositMoney(terms.amount)}.</p>
      {#if terms.kind === 'reuse_pending'}<p class="mt-2 text-fg-65 bk-muted">No se suma otra deuda a la seña que todavía no pagaste.</p>{/if}
      {#if rescheduleDepositDeadline}
       <p class="mt-2 text-fg-65 bk-muted">Plazo para transferir: antes del {rescheduleDepositDeadline.dueLabel}.{rescheduleDepositDeadline.autoCancelSentence ? ` ${rescheduleDepositDeadline.autoCancelSentence}` : ''}</p>
       {#if terms.last_minute || !terms.auto_cancel}<p class="mt-2 text-fg-65 bk-muted">Este turno no se cancelará automáticamente por falta de seña; cualquier decisión la toma el consultorio.</p>{/if}
      {:else if terms.last_minute}<p class="mt-2 text-fg-65 bk-muted">El consultorio resolverá el plazo de pago. Este plazo no provocará una cancelación automática.</p>{/if}
      <p class="mt-2 text-fg-65 bk-muted">El nuevo horario quedará reservado y pendiente de que el consultorio registre esa seña.</p>
     {:else}<p class="mt-3 text-fg-65 bk-muted">Este cambio no genera una nueva seña.</p>{/if}
     {#if rescheduleTargetCutoffNotice}<p class="ux-alert ux-alert-warning mt-3" role="status">{rescheduleTargetCutoffNotice}</p>{/if}
     {#if terms.quote_amount === null}<p class="mt-3 text-sm text-fg-65 bk-muted">No hay un arancel registrado para calcular cuánto resta de la consulta. Podés consultarlo con el consultorio.</p>
     {:else if terms.quote_remainder !== null}<p class="mt-3 text-sm text-fg-65 bk-muted">{reschedulePriceComparison?.hasInsurance ? 'Arancel particular menos anticipos aplicables' : 'Arancel registrado menos anticipos aplicables'}: {formatDepositMoney(terms.quote_remainder)}. Este cálculo sólo incluye los anticipos registrados en este turno.</p>{/if}
     <form method="POST" action="?/reschedule" class="mt-5" use:enhance={progressive}>
      {@render hiddenFields(fields)}
      <input type="hidden" name="starts_at" value={context.selectedStart} />
      <input type="hidden" name="availability_revision" value={context.availabilityRevision} />
      <input type="hidden" name="integration_revision" value={context.integrationRevision ?? ''} />
      <input type="hidden" name="financial_terms" value={JSON.stringify(terms)} />
      <input type="hidden" name="reschedule_price_quote_hash" value={context.reschedulePriceQuote?.hash ?? ''} />
      <button class="ux-btn-primary w-full" disabled={busy}>{busy ? 'Guardando el cambio…' : 'Confirmar reprogramación'}</button>
     </form>
    </div>
   {/if}
  {/if}
  <a class="ux-btn-secondary mt-4 w-full" href={context.url}>Conservar mi turno</a>
  {#if context.canCancel}<p class="mt-4 text-center text-sm"><a class="ux-link" href={cancelUrl}>Prefiero cancelar sin reprogramar</a></p>{/if}
 {:else if !isCancelledOverview}
  <h2 class="ux-section-title">Gestionar mi turno</h2>
  <div class="mt-4 flex flex-wrap gap-3">
   {#if context.canReschedule}<a class="ux-btn-secondary" href={rescheduleUrl}>Reprogramar turno</a>{/if}
   {#if context.canCancel}<a class="ux-btn-secondary" href={cancelUrl}>Cancelar turno</a>{/if}
  </div>
  {#if context.selfManagementWindowClosed}
   <p class="mt-3 text-fg-65 bk-muted" data-self-management-closed-notice>
    {cutoffClosedNotice ?? 'Ya pasó el límite para cancelar o reprogramar este turno online. Escribile al consultorio para coordinar un cambio.'}
   </p>
   {#if whatsappContactHref}
    <a href={whatsappContactHref} target="_blank" rel="noreferrer" class="ux-btn-secondary mt-3 inline-flex">Escribir al consultorio por WhatsApp</a>
   {:else if context.practicePhone && practiceTelHref}
    <p class="mt-2 text-sm text-fg-65 bk-muted">Teléfono del consultorio: <a class="ux-link whitespace-nowrap bk-accent-text" href={practiceTelHref}>{formatPhoneForDisplay(context.practicePhone)}</a></p>
   {/if}
  {:else if !context.canCancel && !context.canReschedule}<p class="mt-3 text-fg-65 bk-muted">Este turno no admite cambios online. Si necesitás ayuda, contactá al consultorio.</p>
  {:else if context.unavailableMessage}<p class="mt-3 text-fg-65 bk-muted">{context.unavailableMessage}</p>{/if}
 {/if}
 {#if hasUnresolvedAmount}<p class={`${hasPrecedingBeforeUnresolved ? 'mt-5 ' : ''}text-fg-65 bk-muted`}>Hay {formatDepositMoney(context.financialSummary.unresolvedAmount)} de dinero registrado por resolver con el consultorio. Esto no confirma una devolución ni reactiva el turno.</p>{/if}
 {#if hasForfeitedAmount}<p class={`${hasPrecedingBeforeForfeited ? 'mt-4 ' : ''}text-sm text-fg-65 bk-muted`}>Señas anteriores que dejaron de aplicarse por cambios ya registrados: {formatDepositMoney(context.financialSummary.forfeitedAmount)}.</p>{/if}
</section>
{/if}
