import { Provider as ReduxProvider } from "react-redux";
import type { ReactNode } from "react";
import { configureStore } from "@reduxjs/toolkit";
import toolReducer from "../src/store";
import { Tool as ToolComponent, type ToolProps } from "./Tool";
import { Features } from "./Features";
import type { WithContext, HowTo as HowToType } from "schema-dts";
import HowTo from "./HowTo";
import AdBlockDetector from "./AdBlockDetector";
import type { adBlockerContentType } from "../src/content/content";

let store: ReturnType<typeof configureStore> | null = null;

function getStore() {
  if (!store) {
    store = configureStore({
      reducer: {
        tool: toolReducer,
      },
    });
  }
  return store;
}

type ToolWrapperProps = ToolProps & {
  features: {
    title: string;
    description: string;
  }[];
  howTo: WithContext<HowToType>;
  seoTitle: string;
  to: string;
  adBlockerContent: adBlockerContentType;
  /** Astro slot="video": the walkthrough, shown right under the tool */
  video?: ReactNode;
};

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export function ToolWrapper(props: ToolWrapperProps) {
  const { features, seoTitle, to, howTo, adBlockerContent, lang, video } = props;
  const reduxStore = getStore();
  return (
    <ReduxProvider store={reduxStore}>
      <ToolComponent {...props} />
      {video}
      <div className="container">
        <HowTo howTo={howTo} alt={seoTitle} imgSrc={to.replace("/", "")} />
      </div>
      <div className="container">
        <Features
          features={features as { title: string; description: string }[]}
          // @ts-ignore
          tool={
            to as
              | "/pdf-to-powerpoint"
              | "/word-to-pdf"
              | "/powerpoint-to-pdf"
              | "/excel-to-pdf"
              | "/html-to-pdf"
              | "/pdf-to-word"
              | "/pdf-to-excel"
              | "/pdf-to-pdf-a"
              | "/pdf-to-text"
          }
        />
      </div>
      <AdBlockDetector content={adBlockerContent} lang={lang} />
    </ReduxProvider>
  );
}
