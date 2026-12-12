import { useId } from "react";
import { faCaretRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export default function Accordion({ title, data, isOpen, toggleAccordion }) {
    const panelId = useId();

    return (
        <div className="flex flex-col">
            <button
                type="button"
                className="flex w-full items-center border-b px-4 pb-4 text-left cursor-pointer"
                onClick={toggleAccordion}
                aria-expanded={isOpen}
                aria-controls={panelId}
            >
                <span className="w-full font-semibold">{title}</span>
                <FontAwesomeIcon
                    icon={faCaretRight}
                    size="sm"
                    className={`transition-transform duration-300 ease-out ${isOpen ? "rotate-90" : ""}`}
                />
            </button>
            {/* grid-rows 0fr -> 1fr animates height to/from "auto" without measuring */}
            <div
                id={panelId}
                role="region"
                aria-hidden={!isOpen}
                className={`grid bg-white transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
            >
                <div className="overflow-hidden">
                    <div className="p-4">{data}</div>
                </div>
            </div>
        </div>
    );
}
