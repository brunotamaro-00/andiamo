"use client";

import { useState, useTransition } from "react";
import { Pencil } from "lucide-react";
import { updateStop, deleteStop } from "@/app/actions/stops";
import { haptics } from "@/lib/haptics";
import { IconButton } from "@/components/ui/IconButton";
import { Button } from "@/components/ui/Button";
import { Modal, SaveBar } from "@/components/ui/Modal";
import { Fold } from "@/components/ui/Fold";
import { Field } from "@/components/ui/Field";
import { NightsStepper } from "@/components/ui/NightsStepper";
import { ToggleRow } from "@/components/ui/ToggleRow";
import { useToast } from "@/components/ui/Toast";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  ItineraryPositionPicker,
  PlacementSummary,
  PositionField,
  PositionPickerFooter,
} from "@/components/ItineraryPositionPicker";
import {
  afterOrderForSlot,
  currentSlotIndex,
  type SpineStop,
} from "@/lib/itinerary-slots";
import { useT } from "@/components/LanguageProvider";

interface Props {
  stopId: string;
  slug: string;
  name: string;
  countryFlag: string;
  nights: number;
  isCandidate: boolean;
  /** Pseudo-cities (Pititas) run in parallel to the sequence — excluded from
   *  `recalculateItinerary`, so they must not move the preview's cursor. */
  isLocal?: boolean;
  currentOrder: number;
  /** The itinerary spine WITHOUT this stop. */
  allStops: SpineStop[];
  tripStartStr: string | null;
}

export function EditStopPanel(props: Props) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <IconButton
        label={t.editStop.title}
        icon={Pencil}
        iconSize={16}
        variant="quiet"
        onClick={() => setOpen(true)}
      />
      {open && <EditModal {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function EditModal({
  stopId, name, countryFlag, nights: initialNights, isCandidate, isLocal,
  currentOrder, allStops, tripStartStr, onClose,
}: Props & { onClose: () => void }) {
  const t = useT();
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [placeOpen, setPlaceOpen] = useState(false);
  const [candidateChecked, setCandidateChecked] = useState(isCandidate);
  const [nights, setNights] = useState(initialNights);
  const [editedName, setEditedName] = useState(name);
  // The gap this stop already occupies. Preselecting it retires the old
  // "Mantener posición actual" sentinel: leave it alone and nothing moves.
  const homeSlot = currentSlotIndex(allStops, currentOrder);
  const [slot, setSlot] = useState(homeSlot);

  const moving = {
    name: editedName,
    countryFlag,
    nights,
    isCandidate: candidateChecked,
    countsTowardCursor: !isLocal,
  };

  function handleSave(formData: FormData) {
    formData.set("isCandidate", candidateChecked ? "true" : "false");
    setMutationError(null);
    startTransition(async () => {
      try {
        const afterOrder =
          slot === homeSlot ? undefined : afterOrderForSlot(allStops, slot);
        const result = await updateStop(stopId, formData, afterOrder);
        if (result?.error) { setMutationError(result.error); return; }
        haptics.success();
        toast(t.editStop.saved);
        onClose();
      } catch {
        haptics.error();
        setMutationError(t.editStop.saveError);
      }
    });
  }

  function handleDelete() {
    setMutationError(null);
    haptics.warning();
    startTransition(async () => {
      try {
        // deleteStop always redirects or throws (its return type is `never`),
        // so there is no resolved { error } to check here — unlike its siblings.
        await deleteStop(stopId);
      } catch {
        haptics.error();
        setMutationError(t.editStop.deleteError);
        // Keep the dialog mounted: it is what renders `error`, so closing it
        // here pushed the message off to the edit form below the fold.
      }
    });
  }

  if (showPicker) {
    return (
      <Modal
        title={t.position.title}
        onClose={onClose}
        onBack={() => setShowPicker(false)}
        locked={isPending}
      >
        <ItineraryPositionPicker
          spine={allStops}
          moving={moving}
          slot={slot}
          onChange={setSlot}
          tripStartStr={tripStartStr}
        />
        <PositionPickerFooter onDone={() => setShowPicker(false)} />
      </Modal>
    );
  }

  return (
    <Modal title={t.editStop.title} onClose={onClose} locked={isPending}>
      <form action={handleSave} className="space-y-3">
        <Field
          label={t.editStop.name}
          name="name"
          value={editedName}
          onChange={(e) => setEditedName(e.target.value)}
          required
        />

        <NightsStepper value={nights} onChange={setNights} />

        {/* No "Llegada" field: the date is derived from tripStartDate + order +
            nights and can't be typed. It shows as the consequence of the
            position, both in the summary and inside the picker. */}
        <Fold
          label={t.editStop.placement}
          summary={
            <PlacementSummary
              spine={allStops}
              moving={moving}
              slot={slot}
              tripStartStr={tripStartStr}
            />
          }
          open={placeOpen}
          onToggle={() => setPlaceOpen((v) => !v)}
        >
          <PositionField
            spine={allStops}
            moving={moving}
            slot={slot}
            tripStartStr={tripStartStr}
            onOpen={() => setShowPicker(true)}
          />

          <ToggleRow
            label={t.editStop.tentative}
            hint={t.editStop.tentativeHint}
            checked={candidateChecked}
            onChange={setCandidateChecked}
          />
        </Fold>

        {/* The confirmation runs in its own dialog: the stop carries notas y
            documentos, so it follows the ConfirmDialog policy (entity with
            children) instead of the inline row confirm. */}
        <Button
          type="button"
          variant="ghost"
          className="w-full text-danger! hover:bg-danger-bg"
          onClick={() => setConfirmDelete(true)}
        >
          {t.editStop.delete}
        </Button>

        {mutationError && (
          <p className="text-sm text-danger font-medium" role="alert">{mutationError}</p>
        )}

        <SaveBar>
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={onClose}
          >
            {t.common.cancel}
          </Button>
          <Button
            type="submit"
            variant="primary"
            className="flex-1"
            loading={isPending}
          >
            {isPending ? t.common.saving : t.common.save}
          </Button>
        </SaveBar>
      </form>

      {confirmDelete && (
        <ConfirmDialog
          title={t.editStop.delete}
          message={t.editStop.deleteMessage(name)}
          busy={isPending}
          error={mutationError}
          onConfirm={handleDelete}
          onClose={() => setConfirmDelete(false)}
        />
      )}
    </Modal>
  );
}
