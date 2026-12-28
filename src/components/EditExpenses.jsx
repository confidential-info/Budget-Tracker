import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { PencilSquareIcon } from "@heroicons/react/24/outline";
import FormDialog from "./ui/FormDialog";
import { useApi } from "../hooks/useApi";
import { getApiErrorMessage } from "../utils/api";
import { notifyNotificationsUpdated } from "../utils/notifications";

export default function EditExpense({ expenseInfo, refreshData }) {
  const request = useApi();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [data, setData] = useState({
    name: "",
    amount: "",
  });

  useEffect(() => {
    if (expenseInfo) {
      setData({
        name: expenseInfo.name || "",
        amount: expenseInfo.amount ?? "",
      });
    }
  }, [expenseInfo]);

  const handleUpdateExpense = async () => {
    if (isSubmitting) return;

    const name = data.name.trim();
    const amountValue = Number(data.amount);

    if (!name) {
      toast.info("Please enter an expense name");
      return;
    }
    if (!Number.isFinite(amountValue) || amountValue <= 0) {
      toast.info("Please enter a valid amount value");
      return;
    }

    setIsSubmitting(true);

    try {
      await request(`/api/v1/expenses/${expenseInfo.id}`, {
        method: "PATCH",
        body: { name, amount: amountValue },
      });

      notifyNotificationsUpdated();
      toast.success("Expense updated successfully");
      setIsOpen(false);
      await refreshData?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const fields = [
    {
      id: "name",
      label: "Expense Name",
      type: "text",
      placeholder: "Eg. Grocery",
      value: data.name,
      onChange: (value) => setData((prev) => ({ ...prev, name: value })),
    },
    {
      id: "amount",
      label: "Expense Amount",
      type: "number",
      placeholder: "Eg. 400",
      value: data.amount,
      onChange: (value) => setData((prev) => ({ ...prev, amount: value })),
    },
  ];

  return (
    <div>
      <button onClick={() => setIsOpen(true)} className="w-full">
        <PencilSquareIcon className="size-6 cursor-pointer text-content-secondary" />
      </button>
      <FormDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Update Expense"
        fields={fields}
        submitText={isSubmitting ? "Updating..." : "Update"}
        cancelText="Close"
        onSubmit={handleUpdateExpense}
        submitDisabled={
          !data.name || data.amount === "" || isSubmitting
        }
      />
    </div>
  );
}
