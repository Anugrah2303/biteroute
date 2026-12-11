"use client";

import { ReactNode, useEffect, useState } from "react";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ImageUploader from "@/components/ui/ImageUploader";
import Input from "@/components/ui/Input";
import Loader from "@/components/ui/Loader";
import Modal from "@/components/ui/Modal";
import { CrudSlice } from "@/store/createCrudSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { RootState } from "@/store";

export type FieldType = "text" | "number" | "textarea" | "image" | "checkbox";

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
}

export interface ColumnConfig<T> {
  label: string;
  render: (item: T) => ReactNode;
}

export type FormValues = Record<string, string | boolean>;

interface ToolbarApi {
  values: FormValues;
  setValues: (updater: (current: FormValues) => FormValues) => void;
}

interface CrudManagerProps<T extends { _id: string }> {
  title: string;
  singular: string;
  stateKey: "sliders" | "categories" | "options" | "areas";
  slice: CrudSlice<T>;
  fields: FieldConfig[];
  columns: ColumnConfig<T>[];
  toValues: (item: T) => FormValues;
  renderToolbar?: (api: ToolbarApi) => ReactNode;
}

function defaultsFor(fields: FieldConfig[]): FormValues {
  return Object.fromEntries(fields.map((f) => [f.name, f.type === "checkbox" ? true : ""]));
}

export default function CrudManager<T extends { _id: string }>({
  title,
  singular,
  stateKey,
  slice,
  fields,
  columns,
  toValues,
  renderToolbar
}: CrudManagerProps<T>) {
  const dispatch = useAppDispatch();
  const state = useAppSelector((root: RootState) => root[stateKey]) as unknown as { items: T[]; loading: boolean; saving: boolean };
  const [editing, setEditing] = useState<T | null>(null);
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<FormValues>(defaultsFor(fields));

  useEffect(() => {
    dispatch(slice.fetchAll({ all: true }));
  }, [dispatch, slice]);

  function openCreate() {
    setEditing(null);
    setValues(defaultsFor(fields));
    setOpen(true);
  }

  function openEdit(item: T) {
    setEditing(item);
    setValues({ ...defaultsFor(fields), ...toValues(item) });
    setOpen(true);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    try {
      if (editing) {
        await dispatch(slice.updateOne({ id: editing._id, body: values })).unwrap();
        toast.success(`${singular} updated`);
      } else {
        await dispatch(slice.createOne(values)).unwrap();
        toast.success(`${singular} created`);
      }
      setOpen(false);
    } catch (message) {
      toast.error(String(message));
    }
  }

  async function handleDelete(item: T) {
    if (!window.confirm(`Delete this ${singular.toLowerCase()}?`)) return;
    try {
      await dispatch(slice.deleteOne(item._id)).unwrap();
      toast.success(`${singular} deleted`);
    } catch (message) {
      toast.error(String(message));
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{title}</h1>
        <Button onClick={openCreate}>Add {singular.toLowerCase()}</Button>
      </div>

      {state.loading && state.items.length === 0 ? (
        <Loader />
      ) : state.items.length === 0 ? (
        <EmptyState title={`No ${title.toLowerCase()} yet`} text={`Create your first ${singular.toLowerCase()} to get started.`} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                {columns.map((column) => (
                  <th key={column.label} className="px-4 py-3 font-semibold">
                    {column.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {state.items.map((item) => (
                <tr key={item._id} className="border-b border-stone-100 last:border-0">
                  {columns.map((column) => (
                    <td key={column.label} className="px-4 py-3">
                      {column.render(item)}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button onClick={() => openEdit(item)} className="mr-3 font-medium text-brand-600 hover:underline">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(item)} className="font-medium text-red-600 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={`${editing ? "Edit" : "Add"} ${singular.toLowerCase()}`}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {renderToolbar?.({ values, setValues })}
          {fields.map((field) => {
            const value = values[field.name];
            if (field.type === "image") {
              return (
                <ImageUploader
                  key={field.name}
                  label={field.label}
                  value={String(value ?? "")}
                  onChange={(url) => setValues((current) => ({ ...current, [field.name]: url }))}
                />
              );
            }
            if (field.type === "checkbox") {
              return (
                <label key={field.name} className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={Boolean(value)}
                    onChange={(e) => setValues((current) => ({ ...current, [field.name]: e.target.checked }))}
                    className="h-4 w-4 accent-orange-500"
                  />
                  {field.label}
                </label>
              );
            }
            if (field.type === "textarea") {
              return (
                <label key={field.name} className="block text-sm">
                  <span className="mb-1 block font-medium text-stone-700">{field.label}</span>
                  <textarea
                    value={String(value ?? "")}
                    onChange={(e) => setValues((current) => ({ ...current, [field.name]: e.target.value }))}
                    rows={3}
                    maxLength={field.maxLength}
                    placeholder={field.placeholder}
                    className="field"
                  />
                </label>
              );
            }
            return (
              <Input
                key={field.name}
                label={field.label}
                type={field.type}
                value={String(value ?? "")}
                required={field.required}
                maxLength={field.maxLength}
                placeholder={field.placeholder}
                min={field.type === "number" ? 0 : undefined}
                onChange={(e) => setValues((current) => ({ ...current, [field.name]: e.target.value }))}
              />
            );
          })}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={state.saving}>
              Save
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
