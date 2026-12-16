"use client";

import {
  PortalSelect,
  type PortalSelectOption,
  type PortalSelectProps,
} from "@/components/shared/portal-select";

export type AdminSelectOption = PortalSelectOption;

export function AdminSelect(props: PortalSelectProps) {
  return <PortalSelect {...props} />;
}
