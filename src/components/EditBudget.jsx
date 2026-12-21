//React Import
import { useEffect, useState } from "react";

//Edit Icon Import i.e. HeroIcon
import { PencilSquareIcon } from "@heroicons/react/24/outline";

//Database Import i.e. PostgreSQL
import { db } from "../utils/dbConfig";
import { Budgets } from "../utils/schema";
import { eq } from "drizzle-orm";

//Pop-Up Import
import { toast } from "react-toastify";
import FormDialog from "./ui/FormDialog";

function EditBudget({ budgetInfo, refreshData }) {
  let [isOpen, setIsOpen] = useState(false);

  const [data, setData] = useState({
    icon: "",
    name: "",
    amount: "",
  });

  useEffect(() => {
    if (budgetInfo) {
      setData({
        icon: budgetInfo.icon || "😊",
        name: budgetInfo.name || "",
        amount: budgetInfo.amount || "",
      });
    }
  }, [budgetInfo]);

  const resetData = () => {
    setData({
      icon: "",
      name: "",
      amount: "",
    });
  };

  const handleUpdateBudget = async () => {
    const result = await db
      .update(Budgets)
      .set({
        name: data.name,
        amount: data.amount,
        icon: data.icon,
      })
      .where(eq(Budgets.id, budgetInfo.id))
      .returning();

    if (result) {
      refreshData();
      toast.success("Budget Updated !!");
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
      type: "amount",
      value: data.amount,
      onChange: (value) =>
        setData((prev) => ({ ...prev, amount: Number(value) })),
    },
  ];

  return (
    <div>
      <button onClick={() => setIsOpen(true)} className="w-full">
        <div className="flex gap-2 rounded border border-indigo-600 bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-transparent hover:text-indigo-600 focus:outline-none focus:ring active:text-indigo-500">
          <PencilSquareIcon className="size-6" /> Edit
        </div>
      </button>
      <FormDialog
        isOpen={isOpen}
        onClose={() => {
          resetData();
          setIsOpen(false);
        }}
        title="Update Budget"
        fields={fields}
        submitText="Update Budget"
        onSubmit={handleUpdateBudget}
        submitDisabled={!data.name || !data.amount}
      />
    </div>
  );
}

export default EditBudget;
