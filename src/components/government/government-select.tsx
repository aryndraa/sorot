"use client";

import {
  PortalSelect,
  type PortalSelectOption,
  type PortalSelectProps,
} from "@/components/shared/portal-select";

export type GovernmentSelectOption = PortalSelectOption;

export function GovernmentSelect(props: PortalSelectProps) {
  return <PortalSelect {...props} />;
}
