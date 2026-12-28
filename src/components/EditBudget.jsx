//React Import
import { useEffect, useState } from "react";

//Edit Icon Import i.e. HeroIcon
import { PencilSquareIcon } from "@heroicons/react/24/outline";

//API Import
import { useApi } from "../hooks/useApi";
import { getApiErrorMessage } from "../utils/api";
import { notifyNotificationsUpdated } from "../utils/notifications";

//Pop-Up Import
import { toast } from "react-toastify";
import FormDialog from "./ui/FormDialog";

function EditBudget({ budgetInfo, refreshData }) {
  const request = useApi();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [data, setData] = useState({
    icon: "😊",
    name: "",
    amount: "",
  });

  useEffect(() => {
    if (budgetInfo) {
      setData({
        icon: budgetInfo.icon || "😊",
        name: budgetInfo.name || "",
        amount: budgetInfo.amount ?? "",
      });
    }
  }, [budgetInfo]);

  const handleUpdateBudget = async () => {
    if (isSubmitting) return;

    const name = data.name.trim();
    const amountValue = Number(data.amount);

    if (!name) {
      toast.info("Please enter a budget name");
      return;
    }
    if (!Number.isFinite(amountValue) || amountValue <= 0) {
      toast.info("Please enter a valid budget amount");
      return;
    }

    setIsSubmitting(true);

    try {
      await request(`/api/v1/budgets/${budgetInfo.id}`, {
        method: "PATCH",
        body: {
          icon: data.icon,
          name,
          amount: amountValue,
        },
      });

      notifyNotificationsUpdated();
      setIsOpen(false);
      toast.success("Budget Updated !!");
      await refreshData?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const fields = [
    {
      id: "icon",
      label: "Emoji Icon",
      type: "emoji-picker",
      value: data.icon,
      onChange: (value) => setData((prev) => ({ ...prev, icon: value })),
    },
    {
      id: "name",
      label: "Budget Name",
      type: "text",
      value: data.name,
      onChange: (value) => setData((prev) => ({ ...prev, name: value })),
    },
    {
      id: "amount",
      label: "Budget Amount",
      type: "number",
      value: data.amount,
      onChange: (value) => setData((prev) => ({ ...prev, amount: value })),
    },
  ];

  return (
    <div>
      <button onClick={() => setIsOpen(true)} className="w-full">
        <div className="flex gap-2 rounded border border-button-default-border bg-button-default px-5 py-2 text-sm font-medium text-button-default-text hover:bg-transparent hover:text-content-accent focus:outline-none focus:ring-2 focus:ring-focus active:bg-button-default-hover">
          <PencilSquareIcon className="size-6" /> Edit
        </div>
      </button>
      <FormDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Update Budget"
        fields={fields}
        submitText={isSubmitting ? "Updating..." : "Update Budget"}
        onSubmit={handleUpdateBudget}
        submitDisabled={!data.name || !data.amount || isSubmitting}
      />
    </div>
  );
}

export default EditBudget;
