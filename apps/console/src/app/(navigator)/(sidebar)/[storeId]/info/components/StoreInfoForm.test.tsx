import { UpdateStorePayload } from "@ssurak/api/schemas/model/store.schema";
import { Store } from "@ssurak/api/types/store/store.interface";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse, PathParams } from "msw";
import { expect, it, vi } from "vitest";
import { API_BASE_URL } from "@/tests/msw/handlers";
import { server } from "@/tests/msw/server";
import { renderWithProviders } from "@/tests/renderWithProviders";
import StoreInfoForm from "./StoreInfoForm";

vi.mock("next/navigation", () => ({
  useParams: () => ({ storeId: "store-1" }),
}));

const STORE_URL = `${API_BASE_URL}/stores/v1/store-1`;

it("저장 직후 재조회가 끝나기 전에 원래 이름으로 되돌려 저장해도 요청을 보낸다", async () => {
  const user = userEvent.setup();
  const patches: UpdateStorePayload[] = [];
  let fetchCount = 0;
  let store: Store = {
    publicId: "store-1",
    name: "처음 이름",
    phone: null,
    address: "서울",
    addressDetail: null,
    description: null,
    isPaused: false,
    acceptedMessage: null,
    timezone: "Asia/Seoul",
    businessDayCutoff: 300,
    orderNumberPrefix: "A",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };

  server.use(
    http.get(STORE_URL, async () => {
      fetchCount += 1;
      // 저장 뒤의 재조회는 끝나지 않게 둔다.
      if (fetchCount > 1) await delay("infinite");
      return HttpResponse.json(store);
    }),
    http.patch<PathParams, UpdateStorePayload>(
      STORE_URL,
      async ({ request }) => {
        const payload = await request.json();
        patches.push(payload);
        store = { ...store, ...payload };
        return HttpResponse.json(store);
      }
    )
  );

  renderWithProviders(<StoreInfoForm />);

  const saveName = async (name: string) => {
    const input = await screen.findByLabelText(/매장 이름/);
    await waitFor(() => expect(input).toBeEnabled());
    await user.clear(input);
    await user.type(input, name);
    const saveButton = screen.getByRole("button", { name: "정보 저장" });
    await waitFor(() => expect(saveButton).toBeEnabled());
    await user.click(saveButton);
  };

  await saveName("바꾼 이름");
  await waitFor(() => expect(patches).toHaveLength(1));
  await waitFor(() => expect(fetchCount).toBe(2));
  await saveName("처음 이름");

  await waitFor(() =>
    expect(patches).toEqual([{ name: "바꾼 이름" }, { name: "처음 이름" }])
  );
});
