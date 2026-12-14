import { ShoeForm } from "@/components/forms/ShoeForm";
import { useAppState } from "@/providers/AppProvider";
export default function Stats() {
  const { row } = useAppState();
  return (
    <ShoeForm
      key={[row?.active_shoe_id, row?.updated_at].join("-")}
      mode={row?.shoe_model ? "stats" : "survey"}
    />
  );
}
