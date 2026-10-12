# Minecraft topic blocks backup

Snapshot saved before replacing the topic blocks with simple filters on October 11, 2026.

- Source commit: `8f4d8eb3d153e42bd3fa723d30a33f365dd8dd6d`
- Hosted Site version: 44
- [Complete snapshot](snapshot.tar.gz)
- [SHA-256 checksum](snapshot.sha256)

The archive contains the complete previous `dist/` directory, including HTML, JavaScript, CSS, theme initialization, fonts, textures, crack overlay, and pickaxe cursor. It also includes the previous README and asset provenance.

The snapshot preserves the three-hit mining logic, resetting an old block's shape when a new topic is started, retaining its paper filter until the new block is mined, the muted grass-and-dirt style, animation, haptics, particles, and terminal integration.

To restore, extract into a separate directory and preview its `dist/` folder. Copy the archived files back into the working checkout only after reviewing any later biography or publication changes; the snapshot includes the entire page as it stood on this date. Then publish through the normal Sites workflow. You can also ask Codex to restore just the archived topic controls while preserving newer content.

This backup is outside the published `dist/` directory.
