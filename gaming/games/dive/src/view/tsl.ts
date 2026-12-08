// Short names for the typed nodes of the Three.js shading language, as DIVE's shaders use them.
import type { Node } from "three/webgpu";

export type F = Node<"float">;
export type V2 = Node<"vec2">;
export type V3 = Node<"vec3">;
export type V4 = Node<"vec4">;
export type B = Node<"bool">;
