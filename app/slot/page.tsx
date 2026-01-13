"use client";

import { useEffect, useState } from "react";

export default function Slot() {
  const close = (...args: any[]) => {
    RingSDK.api.apps.closeApp(...args);
  };

  const [isInitialising, setIsInitialising] = useState(true);
  const [isDirty, setIsDirty] = useState(false);
  const [isError, setIsError] = useState(false);
  const [rawData, setRawData] = useState<string>(`
    {
      "key1": "value1",
      "key2": "value2",
      "key3": "value3"
    }
`);
  const [data, setData] = useState<Record<string, any>>();
  const [title, setTitle] = useState<string>("Slot App");
  const [profile, setProfile] = useState<Record<string, any>>();

  useEffect(() => {
    const getInitialData = async () => {
      try {
        const initialData = await RingSDK.api.apps.getInitialData();
        const profile = await RingSDK.api.auth.getProfile();
        setProfile(profile);

        if (initialData?.data) {
          if (typeof initialData.data === "string") {
            // data is already JSON
            setRawData(
              JSON.stringify(JSON.parse(initialData.data), null, 2)
            );
            setData(JSON.parse(initialData.data));
          } else {
            // data is an object
            setRawData(JSON.stringify(initialData.data, null, 2));
            setData(initialData.data);
          }
        }

        setIsInitialising(false);
      } catch (e) {
        setIsError(true);
      }
    };

    getInitialData();
  }, []);

  useEffect(() => {
    RingSDK.api.topBar.setTitle(title);
  }, [title]);

  useEffect(() => {
    if (isDirty) {
      RingSDK.api.topBar.setState(RingSDK.constants.TopBarStates.MODIFIED);
    } else if (isError) {
      RingSDK.api.topBar.setState(RingSDK.constants.TopBarStates.ERROR);
    } else {
      RingSDK.api.topBar.setState(RingSDK.constants.TopBarStates.DEFAULT);
    }

    RingSDK.api.topBar.setButtons([
      {
        label: "Save",
        onClick: () => {
          close(data);
        },
        isPrimary: true,
        disabled: !isDirty,
        disabledReason: "No changes to save",
      },
      {
        label: "Discard",
        onClick: () => {
          close();
        },
        isPrimary: false,
      },
    ]);
  }, [isDirty, isError, data]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <div className="z-10 items-center justify-between font-mono text-sm">
        <p className="flex justify-center border-b border-gray-300 bg-gradient-to-b from-zinc-200 pb-6 pt-8 backdrop-blur-2xl dark:border-neutral-800 dark:bg-zinc-800/30 dark:from-inherit lg:static lg:w-auto lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4 lg:dark:bg-zinc-800/30">
          Slot path of Ring Publishing Extension App
        </p>

        <input
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="p-2 mt-2 border rounded text-black"
        />

        {isInitialising && (
          <div className="p-4 mt-4 bg-gray-200 rounded-lg">
            {!isError && <p>Initialising...</p>}
            {isError && <p className="text-red-500">Error initialising</p>}
          </div>
        )}

        {!isInitialising && (
          <>
            <div className="flex items-center justify-evenly p-4 mt-4 bg-gray-200 rounded-lg">
              <button
                onClick={() => {
                  setIsDirty(true);
                }}
                className="p-4 mt-4 bg-blue-500 text-white rounded-lg"
              >
                Set dirty
              </button>

              <button
                onClick={() => {
                  setIsError(true);
                }}
                className="p-4 mt-4 bg-red-500 text-white rounded-lg"
              >
                Set error
              </button>

              <button
                onClick={() => {
                  setIsDirty(false);
                  setIsError(false);
                }}
                className="p-4 mt-4 bg-gray-500 text-white rounded-lg"
              >
                Reset
              </button>
            </div>

            <div className="flex items-center justify-evenly p-4 mt-4 bg-gray-200 rounded-lg">
              <textarea
                cols={40}
                rows={40}
                onChange={(e) => {
                  setRawData(e.target.value);
                }}
                value={rawData}
                className="p-4 mt-4 bg-gray-500 text-white rounded-lg"
              ></textarea>

              <button
                onClick={() => {
                  try {
                    setData(JSON.parse(rawData));
                    setIsDirty(true);
                    setIsError(false);
                  } catch (e) {
                    setIsError(true);
                  }
                }}
                className="p-4 mt-4 bg-gray-500 text-white rounded-lg self-start"
              >
                Set data
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
