/** Fetches the moth. The address is built from the origin, because a worker may run from a file in another folder. */
export async function fetchModel(): Promise<ArrayBuffer> {
  const response = await fetch(new URL("/models/moth.glb", self.location.origin));
  if (!response.ok) throw new Error(`The model answered with ${response.status}.`);
  return response.arrayBuffer();
}
