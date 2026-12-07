import JewelArt from "./JewelArt";

export default function ProductImage({
  src,
  alt,
  category,
  material,
  seed = 0,
  className = "",
}: {
  src?: string | null;
  alt: string;
  category: string;
  material: string;
  seed?: number;
  className?: string;
}) {
  if (src)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={`h-full w-full object-cover ${className}`} loading="lazy" />;
  return <JewelArt category={category} material={material} seed={seed} className={`h-full w-full ${className}`} />;
}
