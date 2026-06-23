"use client";

import { useCallback, useEffect, useState } from "react";
import type { CognexCamera, CognexLens } from "@/lib/types";
import {
  loadCustomCameras,
  loadCustomLenses,
  saveCustomCameras,
  saveCustomLenses,
} from "@/lib/custom-equipment";

export function useCustomEquipment() {
  const [customCameras, setCustomCameras] = useState<CognexCamera[]>([]);
  const [customLenses, setCustomLenses] = useState<CognexLens[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setCustomCameras(loadCustomCameras());
    setCustomLenses(loadCustomLenses());
    setLoaded(true);
  }, []);

  const addCamera = useCallback((camera: CognexCamera) => {
    setCustomCameras((prev) => {
      const next = [...prev, camera];
      saveCustomCameras(next);
      return next;
    });
    return camera.id;
  }, []);

  const addLens = useCallback((lens: CognexLens) => {
    setCustomLenses((prev) => {
      const next = [...prev, lens];
      saveCustomLenses(next);
      return next;
    });
    return lens.id;
  }, []);

  const removeCamera = useCallback((id: string) => {
    setCustomCameras((prev) => {
      const next = prev.filter((c) => c.id !== id);
      saveCustomCameras(next);
      return next;
    });
  }, []);

  const removeLens = useCallback((id: string) => {
    setCustomLenses((prev) => {
      const next = prev.filter((l) => l.id !== id);
      saveCustomLenses(next);
      return next;
    });
  }, []);

  return {
    customCameras,
    customLenses,
    loaded,
    addCamera,
    addLens,
    removeCamera,
    removeLens,
  };
}
