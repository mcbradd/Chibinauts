import type { Inherit } from "./lexicon";

export function artSupplies(inherit: Inherit) {
  inherit(
    "block",
    "paint|paint drop|drop of paint|paint blob|paint splatter|paint spill|paint puddle|splash of paint|paintball|paint ball|pigment|dye|fabric dye|food dye|food coloring|food colouring|hair dye|watercolor|watercolour|watercolor paint|watercolour paint|acrylic paint|oil paint|tempera|gouache|poster paint|latex paint|enamel paint|face paint|body paint|finger paint|fingerpaint|wall paint|house paint|spray paint|ink|ink drop|drop of ink|printing ink|india ink|squid ink|ink blot|inkblot",
    {
      paint: "drop",
      w: 37,
      h: 32,
      color: "#ef5036",
    },
  );
  inherit(
    "block",
    "paint can|can of paint|paint bucket|bucket of paint|paint tin|tin of paint|paint pot|pot of paint|paint jar|paint tube|paint bottle|ink bottle|bottle of ink|inkwell|ink well|ink pot|ink cartridge|dye bottle|spray can|spray paint can|aerosol paint|paint tray|paint palette|palette|artist palette|painter's palette|artist's palette",
    { paint: "can", metal: true, w: 46, h: 48, color: "#469bfd" },
  );
  inherit(
    "paintbrush",
    "paint brush|brush|artist brush|artist's brush|painter's brush|painting brush|watercolor brush|watercolour brush|oil brush|calligraphy brush|flat brush|round brush|fan brush|brush pen|ink brush|paint roller|roller brush|paint pad|airbrush|air brush|paint sprayer",
    { paint: "brush", color: "#fb6590" },
  );
  inherit(
    "pencil",
    "pen|ink pen|fountain pen|ballpoint|ballpoint pen|ball point pen|gel pen|quill|quill pen|calligraphy pen|marker|felt tip|felt tip pen|felt pen|magic marker|permanent marker|dry erase marker|whiteboard marker|highlighter|marker pen|paint marker|paint pen|crayon|wax crayon|colored pencil|coloured pencil|color pencil|colour pencil|graphite pencil|drawing pencil|charcoal pencil|pastel|oil pastel|sidewalk chalk|chalk stick|piece of chalk",
    { paint: "pen", color: "#484559" },
  );
  inherit(
    "canvas",
    "art canvas|painting canvas|stretched canvas|canvas board|artist canvas|artist's canvas|drawing board|sketch pad|sketchpad|coloring book|colouring book|drawing paper|art paper|watercolor paper|watercolour paper|easel|whiteboard|dry erase board|chalkboard|blackboard|mural|poster board",
    { art: "canvas", w: 114, h: 84 },
  );
}
