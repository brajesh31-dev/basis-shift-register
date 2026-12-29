# Basis Shift Register

A local educational study of linear transformations in the two-dimensional plane. Manipulate a small integer matrix, compare the source unit square and its transformed image, inspect exact determinant, orientation, rank and probe coordinates. The title refers to moving basis vectors under a map; it is not a change-of-coordinate-basis operation.

![Original geometric basis illustration](site/art/register.svg)

[Open the register](https://brajesh31-dev.github.io/basis-shift-register/) · [Model](docs/MODEL.md) · [Sources](docs/PROVENANCE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md)

## Explore the plane
A 2×2 matrix of four integers from −2 through2 acts on column vectors. Select an independent probe point (x,y), with each coordinate in that same range. The source plane, applied image and draft image share an identical fixed coordinate mapping. Blue shows the first standard-basis image, red the second, and the dark point is the transformed probe. The four source vertices are (0,0),(1,0),(1,1),(0,1); their transformed coordinates appear in an accessible table. Singular maps may collapse the polygon to a line or point and basis vectors may overlap. Exact receipts remove ambiguity.

| Study map | Matrix rows | Determinant | Rank | Orientation |
|---|---|---:|---:|---|
| Shear | (1,1);(0,1) | 1 | 2 | Preserved |
| Reflection | (−1,0);(0,1) | −1 | 2 | Reversed |
| Line collapse | (1,2);(0,0) | 0 | 1 | Collapsed |
| Stretch | (2,0);(0,2) | 4 | 2 | Preserved |
| Point collapse | (0,0);(0,0) | 0 | 0 | Collapsed |

Native numeric controls update a draft image and receipt. Invalid typed values clear its image (fixed axes remain) and disable Apply, preserving the applied source/image/table. Apply adopts a distinct valid draft; Undo restores the previous applied state; Reset returns to shear matrix (1,1;0,1) and probe(2,−1). Presets remain drafts until applied.

## Exact mathematics
For A=[[a,b],[c,d]], transform (x,y) to (ax+by,cx+dy). The vector images of e1=(1,0),e2=(0,1) are the two columns. Determinant ad−bc equals signed area of the transformed unit square. Absolute determinant is its area; negative sign reverses orientation; zero indicates collapse. Rank is2 for nonzero determinant,1 for a nonzero singular matrix and0 for the zero matrix. All calculations are exact small integers. Plot mapping is separately x=120+12X, y=120−12Y; y axis is flipped for screen coordinates. This visualization represents abstract coordinates, not measurements or real navigation.

```mermaid
flowchart TD
 A[Draft matrix and probe] --> B{Valid integer bounds?}
 B -- No --> C[Applied geometry retained]
 B -- Yes --> D[Exact matrix-vector products]
 D --> E[Determinant, rank and orientation]
 D --> F[Draft SVG geometry]
 E --> G[Draft numeric receipt]
 F --> H[Apply distinct snapshot]
 G --> H
 H --> I[Applied source, image, table, receipts]
 I --> J[Undo or reset]
```

## Run and verify
Serve static site directory over HTTP; runtime has no dependencies. Node24 npm test covers all625 bounded matrices and25 probes (15625 cases), independent BigInt matrix-vector products and signed polygon shoelace area, exact plot coordinates, bounds and history. Hosted browser tests actual SVG geometry and numeric receipts for shear/reflection/singular/stretch/zero maps, draft separation, keyboard/touch, invalid input, reset and narrow-screen layout. The corrected implementation passed these gates; see the dated evidence below.

## Verified deployment (2026-12-29)

The initial Pages run [52507940214](https://github.com/brajesh31-dev/basis-shift-register/actions/runs/52507940214) stopped at the independent signed-zero assertion. The production model was corrected to canonicalize exact zero on both transform axes and determinant, without changing the oracle. Run [52508243809](https://github.com/brajesh31-dev/basis-shift-register/actions/runs/52508243809) passed all three Node suites but stopped on invalid CSS selector syntax in the browser fixture; numeric data attribute values were quoted, with all assertion lines unchanged. Neither failed run deployed.

The corrected source commit [c39e631](https://github.com/brajesh31-dev/basis-shift-register/commit/c39e6314fb48fe9dff188fd9757dbd5704b3efee) passed [Pages verification and deployment 52508476926](https://github.com/brajesh31-dev/basis-shift-register/actions/runs/52508476926) and [CodeQL 52508476960](https://github.com/brajesh31-dev/basis-shift-register/actions/runs/52508476960). CodeQL logs confirm full extraction of 4/4 JavaScript, 2/2 Actions and 1/1 HTML files, with results uploaded. An independent exact integer run checked 15,625 bounded configurations and 140,625 assertions.

A separate live browser replay confirmed the shear polygon `120,120 132,120 144,108 132,108` and probe (1,−1); Reflection remained a draft until Apply and then reversed orientation (det −1); the line-collapse polygon `120,120 132,120 156,120 144,120` had rank 1 and probe (5,0); Stretch had determinant 4 and probe (4,4); Point collapse had rank 0 and all four vertices at the origin. Undo restored Stretch, invalid coefficient 3 disabled Apply, and Reset restored Shear with history 0. No errors originating from the app were observed. All four GitHub alert lists (code scanning, dependency vulnerabilities, malware, secret scanning) showed zero open findings, with main as the only branch and zero open PRs or issues. These are observed results, not a guarantee of security or accessibility conformity.

## Sources and limits
MIT [Matrices and Linear Transformations](https://math.mit.edu/~djk/18_022/chapter16/section01.html) and [Determinants](https://math.mit.edu/~djk/18_022/chapter17/section01.html) supply general mathematical context. No copied lecture text, code, figure or problems. All examples, visual design and illustration are original. NASA Space Apps Create Your Own Challenge is broad independent educational inspiration only, not a participation or affiliation claim. No real navigation, engineering, measurement, security use, data storage, external runtime or audio.

See [security](SECURITY.md), [contributing](CONTRIBUTING.md), [support](SUPPORT.md) and [notice](NOTICE.md). Public source availability does not grant a distribution license.
