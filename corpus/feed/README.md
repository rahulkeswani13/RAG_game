# Synthetic feed data

The posts, accounts, and viewer personas in this directory are original fictional
teaching data created for RAG Quest. They are not taken from X or another social
platform. The fixed `asOf` timestamp keeps freshness and seen-post results
reproducible.

Run `node --import tsx corpus/feed/build.ts` to recreate three content JSON files, a
small embedding metadata JSON file, and `embeddings.f32.bin`. The build
script generates 400 posts, 60 accounts, and three viewer profiles, then embeds
each post and profile with `Xenova/all-MiniLM-L6-v2` using mean pooling and L2
normalization. The model id, immutable revision, source hashes, and generation
timestamp are recorded in `embeddings.json`. The source binary stores vector
coordinates as little-endian Float32. The browser feed engine consumes a compact
runtime copy decoded back to Float32; it does not run a model.

The source artifacts stay Float32. `npm run data:feed:publish` writes a compact
browser copy to `public/data/feed`: it converts each coordinate to IEEE 754
Float16 little-endian with round-to-nearest, ties-to-even, and records the exact
binary filename and byte length in the runtime metadata. The browser decodes the
Float16 coordinates to Float32 before using the existing feed engine. For the
current 403 vectors at 384 dimensions, the binary is 309,504 bytes instead of
619,008 bytes; the measured maximum absolute coordinate error is
0.00006103515625. The publish step also runs the complete finite control-grid
reachability check on the decoded runtime vectors; all three authored personas
must retain reachable goals. It leaves the source Float32 artifacts unchanged.

## Model attribution and license

Embedding model: [Xenova/all-MiniLM-L6-v2](https://huggingface.co/Xenova/all-MiniLM-L6-v2/tree/751bff37182d3f1213fa05d7196b954e230abad9), revision `751bff37182d3f1213fa05d7196b954e230abad9`, Apache License 2.0. The model card identifies the model as ONNX weights compatible with Transformers.js and links to [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2), also Apache-2.0. RAG Quest stores precomputed embeddings and does not redistribute model weights.
