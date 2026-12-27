// Body of the Custom node in M_Skyline: window light for the towers far beyond the block.
// Returns 0 (dark) to about 1.4. Inputs: WorldPos float3, Centre float3 (the tower), Normal float3, Share (block restored 0-1), Seed offset.
// Each tower has its own moment to wake: the skyline is the progress bar.
float Id = frac(sin(Centre.x * 0.00131 + Centre.y * 0.00217) * 43758.5453);
float Awake = saturate((Share * 1.08 - Id) * 14.0);
float U = abs(Normal.x) > abs(Normal.y) ? WorldPos.y : WorldPos.x;
float2 Cell = float2(floor(U / 340.0), floor(WorldPos.z / 390.0));
float2 In = float2(frac(U / 340.0), frac(WorldPos.z / 390.0));
float Glass = (In.x > 0.22 && In.x < 0.78 && In.y > 0.30 && In.y < 0.82) ? 1.0 : 0.0;
float R = frac(sin(Cell.x * 12.9898 + Cell.y * 78.233 + Id * 37.7) * 43758.5453);
float Floor = frac(sin(Cell.y * 39.425 + Id * 91.7) * 24634.6345);
float On = R < 0.34 + 0.30 * Floor ? 1.0 : 0.0;
float Wall = abs(Normal.z) < 0.5 ? 1.0 : 0.0;
return Glass * On * Awake * Wall * (0.5 + 0.9 * R);
