// Body of the Custom node for the travelling ring. Returns brightness, 0 when no pulse is running.
// Inputs: WorldPos float3, Pulse float4 (xyz = centre, w = radius), Intensity, Width.
if (Intensity <= 0.0) { return 0.0; }
float D = distance(WorldPos, Pulse.xyz) - Pulse.w;
float Edge = D / max(Width, 1.0);
// Sharp leading edge outside the ring, long soft trail inside it.
float Front = exp(-Edge * Edge * 9.0);
float Trail = (D < 0.0) ? exp(Edge * 1.2) * 0.35 : 0.0;
return max(Front, Trail) * Intensity;
