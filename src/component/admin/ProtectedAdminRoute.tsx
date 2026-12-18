
import { useEffect } from "react";
import {
  Navigate,
  Outlet,
} from "react-router-dom";
import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  clearAdminToken,
  getAdminToken,
} from "../../services/api";

import { getAdminProfile } from "../../services/admin.service";

const ProtectedAdminRoute = () => {
  const queryClient = useQueryClient();
  const token = getAdminToken();

  const {
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["admin", "profile"],
    queryFn: getAdminProfile,
    enabled: Boolean(token),
    retry: false,
  });

  useEffect(() => {
    if (isError) {
      clearAdminToken();
      queryClient.removeQueries({
        queryKey: ["admin"],
      });
    }
  }, [isError, queryClient]);

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#EFF5FF]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#DCEAFF] border-t-[#1765D1]" />
          <p className="mt-4 text-sm font-medium text-gray-600">
            Verifying administrator...
          </p>
        </div>
      </div>
    );
  }

  if (isError) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedAdminRoute;
