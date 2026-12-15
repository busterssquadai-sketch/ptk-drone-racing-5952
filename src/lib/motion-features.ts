/**
 * Возможности Framer Motion, загружаемые лениво (динамический import в
 * MotionProvider). domMax нужен для layout/layoutId-анимаций пилюль
 * навигации и фильтров; он выносится в отдельный асинхронный чанк и
 * не блокирует первую отрисовку.
 */
import { domMax } from "framer-motion";

export default domMax;
