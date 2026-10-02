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
timestamp are recorded in `embeddings.json`. Vector coordinates are stored as
little-endian Float32 in the binary file; the browser decodes it without parsing
the coordinates as JSON. The browser feed engine consumes those vectors; it does
not run a model.

## Model attribution and license

Embedding model: [Xenova/all-MiniLM-L6-v2](https://huggingface.co/Xenova/all-MiniLM-L6-v2/tree/751bff37182d3f1213fa05d7196b954e230abad9), revision `751bff37182d3f1213fa05d7196b954e230abad9`, Apache License 2.0. The model card identifies the model as ONNX weights compatible with Transformers.js and links to [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2), also Apache-2.0. RAG Quest stores precomputed embeddings and does not redistribute model weights.
