# Restore T55-My-Pencil-Wrote-Back.mp4

Keep all 3 numbered pieces in this folder. From here run `python3 restore.py --verify-only` to check the pieces, total length and combined SHA-256. Run `python3 restore.py` to rebuild the MP4 in the parent directory. Use `--output-dir PATH` for another existing directory. Existing files stay intact. On Linux, `sha256sum -c SHA256SUMS` also checks the manifest, script and this guide.

The master is 13,335,982 bytes with SHA-256 `632a0c0adba3a887dbd60eb4e766bb19a208361f211091fe9ab786dcc5e6a11c`.
