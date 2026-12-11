"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import api from "@/lib/axios";
import { ApiResponse } from "@/interfaces";
import { getErrorMessage } from "@/utils/getError";
import { FormValues } from "./CrudManager";

interface SliderAiHelperProps {
  setValues: (updater: (current: FormValues) => FormValues) => void;
}

export default function SliderAiHelper({ setValues }: SliderAiHelperProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);

  async function generate() {
    if (prompt.trim().length < 3) {
      toast.error("Describe the banner first");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post<ApiResponse<{ title: string; subtitle: string }>>("/sliders/generate", { prompt });
      setValues((current) => ({ ...current, title: data.data.title, subtitle: data.data.subtitle }));
      toast.success("Copy generated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg border border-brand-200 bg-brand-50 p-3">
      <p className="mb-2 text-sm font-medium text-brand-700">Write banner text with AI</p>
      <div className="flex gap-2">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Weekend pizza offer, 20% off"
          className="field"
          maxLength={300}
        />
        <Button type="button" onClick={generate} loading={loading}>
          Generate
        </Button>
      </div>
    </div>
  );
}
