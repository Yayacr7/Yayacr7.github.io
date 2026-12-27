// Body of the Custom node in MF_WorldMemory. Returns 0 (blackout) to 1 (remembered).
// Inputs: WorldPos float3, Mem0..Mem7 float4 (xyz = centre, w = radius), Softness, EdgeNoise,
// and for the 4 rooms nearest the camera: RoomMin (xyz, w = 1 when used), RoomMax (xyz),
// RoomWave (xyz = where the light started, w = how far it has run).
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
// Inside a room only the room counts, so a street surge cannot light a flat it never reached.
#define RK_ROOM(LO, HI, WAVE) if (LO.w > 0.5 && P.x > LO.x && P.y > LO.y && P.z > LO.z && P.x < HI.x && P.y < HI.y && P.z < HI.z) { float T = saturate((WAVE.w - distance(P, WAVE.xyz) + Push * 0.4) * S); M = WAVE.w > 0.0 ? T * T * (3.0 - 2.0 * T) : 0.0; }
RK_ROOM(RoomMin0, RoomMax0, RoomWave0)
RK_ROOM(RoomMin1, RoomMax1, RoomWave1)
RK_ROOM(RoomMin2, RoomMax2, RoomWave2)
RK_ROOM(RoomMin3, RoomMax3, RoomWave3)
#undef RK_ROOM
return M;
