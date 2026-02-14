# Legal — Artwork Licensing & Compliance

## Overview

Nursery Room Art exclusively uses artwork that is in the **public domain** or released under
the **CC0 1.0 Universal** (Creative Commons Zero) license. This ensures full legal compliance
for commercial use without requiring attribution (though we provide it voluntarily).

## Acceptable Licenses

The following licenses are the ONLY ones accepted for import into this store:

| License | Code | Commercial Use | Attribution Required | Notes |
| --- | --- | --- | --- | --- |
| CC0 1.0 Universal | `cc0` | Yes | No | Creator waives all rights |
| Public Domain Mark 1.0 | `pdm` | Yes | No | Work is already in the public domain |

## Explicitly Excluded Licenses

The following licenses are **NOT** acceptable and must never be imported:

- CC BY (Attribution) — requires attribution, ambiguous in commercial print context
- CC BY-SA (Attribution-ShareAlike) — requires attribution + share-alike
- CC BY-NC (Attribution-NonCommercial) — prohibits commercial use
- CC BY-ND (Attribution-NoDerivatives) — prohibits derivatives
- Any combination of the above (CC BY-NC-SA, CC BY-NC-ND, etc.)
- All Rights Reserved
- Any proprietary or unclear license

## Approved Sources

### Openverse API (Primary)
- URL: https://api.openverse.org
- Filter: `license=cc0,pdm`
- The import script enforces this filter automatically
- Openverse aggregates from multiple sources (Flickr, Wikimedia, etc.)

### Wikimedia Commons (Optional)
- Only public domain works (PD-old, PD-US, PD-author, etc.)
- Must verify each image's specific license status

### The Metropolitan Museum of Art Open Access (Optional)
- URL: https://metmuseum.github.io
- Only works marked `isPublicDomain: true`
- These are in the public domain (CC0)

## Source Metadata

Every imported artwork stores the following metadata:

- `source_name` — The platform/source (e.g., "Openverse", "Wikimedia Commons")
- `source_url` — Link to the original page where the artwork was found
- `creator_name` — The original creator/artist, if known
- `license_name` — Full license name (e.g., "CC0 1.0 Universal")
- `license_url` — Link to the license deed
- `attribution_text` — Human-readable attribution string
- `original_asset_url` — Direct link to the original image file

## Voluntary Attribution

Even though CC0 and public domain works do not legally require attribution, we display
attribution information on every product page as a matter of good practice and transparency.
This includes:

- The source where the artwork was found
- The creator's name (when available)
- The specific license
- A link to the original work

## Adding New Sources

Before adding a new artwork source:

1. Verify the source explicitly permits commercial use of its content
2. Confirm the API or download mechanism respects the source's terms of service
3. Only import works that are CC0 or Public Domain — no exceptions
4. Store complete source metadata for every imported work
5. Test the import with a small batch first

## Responsibility

The store operator is responsible for:

- Verifying that all imported artwork is genuinely CC0/Public Domain
- Periodically auditing the catalog for compliance
- Removing any artwork if its licensing status is disputed
- Responding to any takedown requests promptly

## Contact

If you believe any artwork in this store is incorrectly licensed or you are the creator
and wish to have it removed, please contact the store operator immediately.
