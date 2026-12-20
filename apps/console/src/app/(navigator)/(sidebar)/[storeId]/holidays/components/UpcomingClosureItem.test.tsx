import { closuresUrl } from "@ssurak/api/core/store/businessHour/httpClosures";
import useQueryWithAuth from "@ssurak/api/hooks/useQueryWithAuth";
import { UpdateClosurePayload } from "@ssurak/api/schemas/model/businessHour.schema";
import { StoreClosure } from "@ssurak/api/types/businessHour/businessHour.interface";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { delay, http, HttpResponse, PathParams } from "msw";
import { expect, it } from "vitest";
import { API_BASE_URL } from "@/tests/msw/handlers";
import { server } from "@/tests/msw/server";
import { renderWithProviders } from "@/tests/renderWithProviders";
import UpcomingClosureItem from "./UpcomingClosureItem";

const CLOSURES_URL = `${API_BASE_URL}/stores/v1/store-1/closures`;

function ClosureFromQuery() {
  const { data } = useQueryWithAuth<StoreClosure[]>(
    closuresUrl("store-1", { from: "2026-12-01", to: "2026-12-31" })
  );
  const closure = data?.[0];
  return closure ? (
    <UpcomingClosureItem
      storeId="store-1"
      closure={closure}
      today="2026-12-21"
      cutoff={300}
    />
  ) : null;
}

it("저장 직후 재조회가 끝나기 전에 다른 시각을 바꿔도 먼저 저장한 값을 덮어쓰지 않는다", async () => {
  const patches: UpdateClosurePayload[] = [];
  let fetchCount = 0;
  let closure: StoreClosure = {
    publicId: "closure-1",
    date: "2026-12-25",
    reason: null,
    openMinute: 660,
    closeMinute: 1260,
  };

  server.use(
    http.get(CLOSURES_URL, async () => {
      fetchCount += 1;
      // 저장 뒤의 재조회는 끝나지 않게 둔다.
      if (fetchCount > 1) await delay("infinite");
      return HttpResponse.json([closure]);
    }),
    http.patch<PathParams, UpdateClosurePayload>(
      `${CLOSURES_URL}/closure-1`,
      async ({ request }) => {
        const payload = await request.json();
        patches.push(payload);
        closure = { ...closure, ...payload };
        return HttpResponse.json(closure);
      }
    )
  );

  renderWithProviders(<ClosureFromQuery />);

  const openThumb = await screen.findByRole("slider", { name: /오픈 시각/ });
  openThumb.focus();
  fireEvent.keyDown(openThumb, { key: "ArrowRight" });
  await waitFor(() => expect(fetchCount).toBe(2), { timeout: 3000 });

  const closeThumb = screen.getByRole("slider", { name: /마감 시각/ });
  closeThumb.focus();
  fireEvent.keyDown(closeThumb, { key: "ArrowRight" });
  await waitFor(() => expect(patches).toHaveLength(2), { timeout: 3000 });

  expect(patches).toEqual([
    { openMinute: 670, closeMinute: 1260 },
    { openMinute: 670, closeMinute: 1270 },
  ]);
});

it("슬라이더를 움직이고 저장이 나가기 전에 화면을 떠나도 한 번 저장한다", async () => {
  const patches: UpdateClosurePayload[] = [];
  const closure: StoreClosure = {
    publicId: "closure-1",
    date: "2026-12-25",
    reason: null,
    openMinute: 660,
    closeMinute: 1260,
  };

  server.use(
    http.get(CLOSURES_URL, () => HttpResponse.json([closure])),
    http.patch<PathParams, UpdateClosurePayload>(
      `${CLOSURES_URL}/closure-1`,
      async ({ request }) => {
        const payload = await request.json();
        patches.push(payload);
        return HttpResponse.json({ ...closure, ...payload });
      }
    )
  );

  const { unmount } = renderWithProviders(<ClosureFromQuery />);

  const openThumb = await screen.findByRole("slider", { name: /오픈 시각/ });
  openThumb.focus();
  fireEvent.keyDown(openThumb, { key: "ArrowRight" });
  expect(patches).toHaveLength(0);
  unmount();

  await waitFor(() => expect(patches).toHaveLength(1));
  // 지운 타이머가 뒤늦게 한 번 더 보내지 않는지 저장 지연(500ms)보다 길게 본다.
  await delay(600);
  expect(patches).toEqual([{ openMinute: 670, closeMinute: 1260 }]);
});
