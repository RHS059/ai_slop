# Restore T46-I-Lost-My-Bounce.mp4

Keep all 3 numbered pieces in this folder. From here run `python3 restore.py --verify-only` to check the pieces, total length and combined SHA-256. Run `python3 restore.py` to rebuild the MP4 in the parent directory. Use `--output-dir PATH` for another existing directory. Existing files stay intact. On Linux, `sha256sum -c SHA256SUMS` also checks the manifest, script and this guide.

The master is 17,012,168 bytes with SHA-256 `6a18aa2342fb294de7329a9f17c3896d989c5f0f7ea8e59360e1b646018556e7`.
