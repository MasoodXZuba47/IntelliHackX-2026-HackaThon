// Frontend helper to fetch product details from our proxy endpoint.
// The server implements a GET handler that expects a `url` query param.
export async function fetchProductDetails(productUrl: string) {
  const response = await fetch(
    `/api/product-details?url=${encodeURIComponent(productUrl)}`
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch product details: ${response.statusText}`);
  }
  return response.json();
}
