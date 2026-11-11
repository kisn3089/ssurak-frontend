import { ReplaceBusinessHoursPayload } from "../../../schemas/model/businessHour.schema";
import { StoreBusinessHour } from "../../../types/businessHour/businessHour.interface";
import { http } from "../../axios/http";

export const businessHoursPath = (storeId: string) =>
  `/stores/v1/${storeId}/business-hours`;

async function fetchList(storeId: string): Promise<StoreBusinessHour[]> {
  const response = await http.get<StoreBusinessHour[]>(
    businessHoursPath(storeId)
  );
  return response.data;
}

export type ReplaceBusinessHoursParams = {
  storeId: string;
  replaceBusinessHoursPayload: ReplaceBusinessHoursPayload;
};

/** 요일별 영업시간 전체 교체. 보내지 않은 요일은 서버에서 삭제된다(= 정기 휴무). */
async function replace({
  storeId,
  replaceBusinessHoursPayload,
}: ReplaceBusinessHoursParams): Promise<StoreBusinessHour[]> {
  const response = await http.put<StoreBusinessHour[]>(
    businessHoursPath(storeId),
    replaceBusinessHoursPayload
  );
  return response.data;
}

export const httpBusinessHours = { fetchList, replace };
