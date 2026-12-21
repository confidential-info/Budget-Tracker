import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { db } from "../utils/dbConfig";
import { Expenses } from "../utils/schema";
import { eq } from "drizzle-orm";
import { PencilSquareIcon } from "@heroicons/react/24/outline";
import FormDialog from "./ui/FormDialog";
// import FormDialog from "../ui/FormDialog";

export default function EditExpense({ expenseInfo, refreshData }) {
  const [isOpen, setIsOpen] = useState(false);

  const [data, setData] = useState({
    name: "",
    amount: "",
  });

  useEffect(() => {
    if (expenseInfo) {
      setData({
        name: expenseInfo.name || "",
        amount: expenseInfo.amount || "",
      });
    }
  }, [expenseInfo]);

  const handleUpdateExpense = async () => {
    const amountValue = Number(data.amount);

    if (!amountValue || isNaN(amountValue) || amountValue < 0) {
      toast.info("Please enter a valid amount value");
      return;
    }

    const result = await db
      .update(Expenses)
      .set({ name: data.name, amount: amountValue })
      .where(eq(Expenses.id, expenseInfo.id))
      .returning();
    if (result) {
      refreshData();
      toast.success("Expense updated successfully");
      setIsOpen(false);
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
      onChange: (value) =>
        setData((prev) => ({ ...prev, amount: Number(value) })),
    },
  ];

  return (
    <div>
      <button onClick={() => setIsOpen(true)} className="w-full">
        <PencilSquareIcon className="size-6 cursor-pointer text-gray-700 dark:text-slate-300" />
      </button>
      <FormDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Update Expense"
        fields={fields}
        submitText="Update"
        cancelText="Close"
        onSubmit={handleUpdateExpense}
        submitDisabled={!data.name || data.amount === ""}
      />
    </div>
  );
}
