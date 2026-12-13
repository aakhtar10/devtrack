import { useOutletContext } from "react-router-dom";

import type {
  OrganizationListItem,
} from "../types/organization.types";

export function useOrganizationWorkspace() {
  return useOutletContext<OrganizationListItem>();
}