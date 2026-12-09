import { deleteContactMessageAction, retryContactNotificationAction } from "@/app/actions/contact";
import { Button } from "@/components/ui/button";
import { NativeHiddenInput } from "@/components/ui/hidden-input";

export function ContactRecoveryActions({
  locale,
  id,
  failed,
  labels,
}: {
  locale: string;
  id: string;
  failed: boolean;
  labels: { retry: string; delete: string; confirm: string; confirmButton: string };
}) {
  return (
    <>
      {failed && (
        <form action={retryContactNotificationAction}>
          <NativeHiddenInput name="locale" value={locale} />
          <NativeHiddenInput name="id" value={id} />
          <Button type="submit" variant="outline" size="sm">
            {labels.retry}
          </Button>
        </form>
      )}
      <details>
        <summary className="cursor-pointer text-sm underline">{labels.delete}</summary>
        <p className="text-sm">{labels.confirm}</p>
        <form action={deleteContactMessageAction}>
          <NativeHiddenInput name="locale" value={locale} />
          <NativeHiddenInput name="id" value={id} />
          <NativeHiddenInput name="confirm" value="1" />
          <Button type="submit" variant="outline" size="sm">
            {labels.confirmButton}
          </Button>
        </form>
      </details>
    </>
  );
}
