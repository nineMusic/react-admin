import { Icon } from "@iconify/react";

import type { IconProps } from "@iconify/react";

interface Props extends IconProps {
	size?: IconProps["width"];
}
export default function Iconify({ icon, size = "1em", className = "", ...other }: Props) {
	return (
		<div className="inline-flex align-middle anticon">
			<Icon
				icon={icon}
				width={size}
				height={size}
				className={`m-auto inline-block ${className}`}
				{...other} />
		</div>
	);
}