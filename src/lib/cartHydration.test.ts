import { describe, expect, it, vi } from "vitest";
import { loadCartWithRetry } from "./cartHydration";

describe("loadCartWithRetry", () => {
  it("retries a failed initial fetch once", async () => {
    const load = vi.fn()
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce({ id: "cart" });

    await expect(loadCartWithRetry(load)).resolves.toEqual({ id: "cart" });
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("does not retry after a successful first fetch", async () => {
    const load = vi.fn().mockResolvedValue({ id: "cart" });
    await expect(loadCartWithRetry(load)).resolves.toEqual({ id: "cart" });
    expect(load).toHaveBeenCalledOnce();
  });
});
