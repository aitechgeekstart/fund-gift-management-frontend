import { decorate } from "@/decorators";
import useCustomSWR from "@/swr/use-custom-swr";

export function useAddresses(isReady = false, params = {}) {
  const swr = useCustomSWR(
    isReady,
    "/api/v1/user/master_data/thai_addresses",
    true,
    null,
    params,
  );
  const data = swr.data?.thai_addresses
    ? decorate(swr.data?.thai_addresses, "address")
    : {};

  return {
    ...swr,
    data,
  };
}
