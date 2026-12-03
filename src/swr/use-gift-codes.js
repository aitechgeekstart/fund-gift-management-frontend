import { decorate } from "@/decorators";
import useCustomSWR from "@/swr/use-custom-swr";

export function useGiftCodes(isReady = false, id, params = {}) {
  const swr = useCustomSWR(
    isReady && !!id,
    `/api/v1/user/gift_campaigns/${id}/gift_codes`,
    true,
    null,
    params,
  );
  const data = swr.data?.gift_codes
    ? decorate(swr.data?.gift_codes, "giftCode")
    : [];
  const rowCount =
    swr.data && swr.data?.response.status === 200 ? swr.data.total_count : 0;

  return {
    ...swr,
    data,
    rowCount,
  };
}
