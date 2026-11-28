// The background of the dark areas on the public pages: coloured light, a floor
// grid in perspective and a few shaded spheres. It is plain CSS and decoration
// only. The parent needs the classes "relative isolate".

import './public.css'

export default function Backdrop() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="scene-floor" />
      <span className="orb orb-large" />
      <span className="orb orb-medium" />
      <span className="orb orb-small" />
    </div>
  )
}
