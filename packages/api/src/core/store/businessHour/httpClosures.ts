import {
  ClosureRangeQuery,
  CreateClosurePayload,
  UpdateClosurePayload,
} from "../../../schemas/model/businessHour.schema";
import { StoreClosure } from "../../../types/businessHour/businessHour.interface";
import { http } from "../../axios/http";

/** 쿼리 키 접두사로도 쓴다. 구간이 다른 조회를 한 번에 무효화할 때 이 경로까지만 맞춘다. */
export const closuresPath = (storeId: string) =>
  `/stores/v1/${storeId}/closures`;

/** 구간을 생략하면 서버가 오늘(영업일)부터 90일을 돌려준다. */
export const closuresUrl = (storeId: string, range?: ClosureRangeQuery) => {
  const params = new URLSearchParams();
  if (range?.from) params.set("from", range.from);
  if (range?.to) params.set("to", range.to);
  const query = params.toString();
  return query ? `${closuresPath(storeId)}?${query}` : closuresPath(storeId);
};

async function fetchList(
  storeId: string,
  range?: ClosureRangeQuery
): Promise<StoreClosure[]> {
  const response = await http.get<StoreClosure[]>(closuresUrl(storeId, range));
  return response.data;
}

async function create(
  storeId: string,
  payload: CreateClosurePayload
): Promise<StoreClosure> {
  const response = await http.post<StoreClosure>(
    closuresPath(storeId),
    payload
  );
  return response.data;
}

/** 날짜는 바꿀 수 없다. openMinute·closeMinute을 함께 null로 보내면 종일 휴무가 된다. */
async function update(
  storeId: string,
  closureId: string,
  payload: UpdateClosurePayload
): Promise<StoreClosure> {
  const response = await http.patch<StoreClosure>(
    `${closuresPath(storeId)}/${closureId}`,
    payload
  );
  return response.data;
}

async function remove(storeId: string, closureId: string): Promise<void> {
  await http.delete(`${closuresPath(storeId)}/${closureId}`);
}

export const httpClosures = { fetchList, create, update, remove };
