<script lang="ts">
 import type { BookingDay, BookingDateWindow, BookingSelection, BookingQuery } from '$lib/scheduling/booking-view';
 let {
  days,
  dateWindow,
  selection,
  compact = false,
  embedded = false,
  title = 'Elegí un día',
  emptyDescription,
  showChangeAlternative = true,
  navLabel = 'Otras fechas para reservar',
  queryFor,
  visibleDayCount = $bindable(6),
  activeStepCard = $bindable(null)
 }: {
  days: BookingDay[];
  dateWindow?: BookingDateWindow | null;
  selection?: BookingSelection;
  compact?: boolean;
  embedded?: boolean;
  title?: string;
  emptyDescription?: string;
  showChangeAlternative?: boolean;
  navLabel?: string;
  queryFor: (params: BookingQuery) => string;
  visibleDayCount?: number;
  activeStepCard?: HTMLElement | null;
 } = $props();
 const visibleDays = $derived(days.slice(0, visibleDayCount));
 const dateWindowLabel = $derived.by(() => {
  if (!dateWindow) return '';
  const formatter = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  return formatter.formatRange(new Date(dateWindow.fromDate + 'T12:00:00Z'), new Date(dateWindow.toDate + 'T12:00:00Z'));
 });
 const resolvedEmptyDescription = $derived(
  emptyDescription ??
   (dateWindow?.nextFromDate
    ? 'Probá con las siguientes fechas.'
    : 'Elegí otro servicio o profesional, o consultá al consultorio.')
 );
</script>

{#snippet dateBody()}
 {#if embedded}
  <h3 class="text-lg font-bold text-fg bk-text">{title}</h3>
 {:else}
  <h2 class="ux-section-title">{title}</h2>
 {/if}
 {#if dateWindowLabel}<p class="mt-2 text-sm text-fg-70 bk-muted">{dateWindowLabel}</p>{/if}
 {#if visibleDays.length > 0}
  <div class="mt-4 grid gap-3 sm:grid-cols-2" aria-label="Días disponibles">
   {#each visibleDays as day (day.date)}
    <a
     data-sveltekit-noscroll
     data-sveltekit-preload-data="hover"
     href={queryFor({ date: day.date, slot: '' })}
     class="ux-choice px-4 py-3"
    >
     <span class="block font-bold text-fg bk-text">{day.label}</span>
     <span class="mt-0.5 block text-sm text-fg-50 bk-muted">
      Horarios disponibles
     </span>
    </a>
   {/each}
  </div>
 {/if}
 {#if visibleDayCount < days.length}
  <button
   type="button"
   class="ux-btn-secondary mt-4 w-full"
   onclick={() => (visibleDayCount = Math.min(visibleDayCount + 6, days.length))}
  >
   Ver más días
  </button>
 {/if}
 {#if days.length === 0}
  <div class="ux-empty mt-4">
   <p class="font-bold text-fg-80 bk-muted">
    No hay horarios disponibles entre estas fechas.
   </p>
   <p class="mt-2 text-sm text-fg-55 bk-muted">
    {resolvedEmptyDescription}
   </p>
   {#if showChangeAlternative && selection}
    <a
     data-sveltekit-noscroll
     href={queryFor({
      ...(compact ? { service_id: '' } : {}),
      booking_mode: selection.bookingMode,
      professional_id: '',
      professional_ids: '',
      date: '',
      slot: ''
     })}
     class="mt-4 inline-flex font-bold text-accent-400 hover:underline bk-accent-text"
    >
     {compact ? 'Cambiar el servicio' : selection.bookingMode === 'joint' ? 'Cambiar el equipo' : 'Cambiar el profesional'}
    </a>
   {/if}
  </div>
 {/if}
 {#if dateWindow && (dateWindow.previousFromDate || (dateWindow.nextFromDate && visibleDayCount >= days.length))}
  <nav aria-label={navLabel} class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
   {#if dateWindow.previousFromDate}
    <a
     class="ux-btn-secondary min-w-0 text-center"
     data-sveltekit-noscroll
     data-sveltekit-preload-data="off"
     href={queryFor({ dates_from: dateWindow.previousFromDate, date: '', slot: '' })}
    >Fechas anteriores</a>
   {/if}
   {#if dateWindow.nextFromDate && visibleDayCount >= days.length}
    <a
     class={days.length === 0 ? 'ux-btn-primary min-w-0 text-center sm:col-start-2' : 'ux-btn-secondary min-w-0 text-center sm:col-start-2'}
     data-sveltekit-noscroll
     data-sveltekit-preload-data="off"
     href={queryFor({ dates_from: dateWindow.nextFromDate, date: '', slot: '' })}
    >Fechas siguientes</a>
   {/if}
  </nav>
 {/if}
{/snippet}

{#if embedded}
 <div class="mt-5 scroll-mt-5" bind:this={activeStepCard} data-reschedule-days>
  {@render dateBody()}
 </div>
{:else}
 <section class="ux-card scroll-mt-5" bind:this={activeStepCard}>
  {@render dateBody()}
 </section>
{/if}
