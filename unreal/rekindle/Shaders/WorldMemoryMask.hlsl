// Body of the Custom node in MF_WorldMemory. Returns 0 (blackout) to 1 (remembered).
// Inputs: WorldPos float3, Mem0..Mem7 float4 (xyz = centre, w = radius), Softness, EdgeNoise.
// Same maths as WorldMemory::FField::Sample in Core/WorldMemoryMath.h.
// EdgeNoise is in centimetres: it makes the edge ragged instead of a perfect circle.
float3 P = WorldPos;
float N = sin(P.x * 0.021 + sin(P.y * 0.013) * 2.0) * sin(P.y * 0.019 + sin(P.z * 0.017) * 2.0) * sin(P.z * 0.023 + P.x * 0.011);
float Push = N * EdgeNoise;
float S = 1.0 / max(Softness, 1.0);
float M = 0.0;
#define RK_SPHERE(V) if (V.w > 0.0) { float T = saturate((V.w - distance(P, V.xyz) + Push) * S); M = max(M, T * T * (3.0 - 2.0 * T)); }
RK_SPHERE(Mem0)
RK_SPHERE(Mem1)
RK_SPHERE(Mem2)
RK_SPHERE(Mem3)
RK_SPHERE(Mem4)
RK_SPHERE(Mem5)
RK_SPHERE(Mem6)
RK_SPHERE(Mem7)
#undef RK_SPHERE
return M;
