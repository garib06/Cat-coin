export async function catToDogByUid(
  fromUid: string,
  toUid: string,
  amount: number,
) {
  const baseUrl = process.env.NEXT_PUBLIC_BRIDGE_URL || "http://localhost:4000";
  const res = await fetch(`${baseUrl}/cat-to-dog`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fromUid,
      toUid,
      amount,
    }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Transfer failed");
  }

  return res.json();
}
