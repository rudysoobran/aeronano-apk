package com.aeronano.airlift8ch;

import android.Manifest;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.util.ArrayList;
import java.util.Locale;

@CapacitorPlugin(
    name = "VoiceCommand",
    permissions = {
        @Permission(
            alias = "audio",
            strings = { Manifest.permission.RECORD_AUDIO }
        )
    }
)
public class VoiceCommandPlugin extends Plugin {
    private SpeechRecognizer speechRecognizer;
    private PluginCall activeCall;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    @PluginMethod
    public void listen(PluginCall call) {
        if (getPermissionState("audio") != PermissionState.GRANTED) {
            requestPermissionForAlias("audio", call, "audioPermissionCallback");
            return;
        }
        startRecognitionOnMainThread(call);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        mainHandler.post(() -> {
            destroyRecognizer();
            if (activeCall != null) {
                activeCall.reject("Voice listening cancelled");
                activeCall = null;
            }
            call.resolve();
        });
    }

    @PermissionCallback
    private void audioPermissionCallback(PluginCall call) {
        if (getPermissionState("audio") == PermissionState.GRANTED) {
            startRecognitionOnMainThread(call);
        } else {
            call.reject("Microphone permission is required for voice commands");
        }
    }

    private void startRecognitionOnMainThread(PluginCall call) {
        mainHandler.post(() -> {
            if (!SpeechRecognizer.isRecognitionAvailable(getContext())) {
                call.reject("Speech recognition service unavailable on this device");
                return;
            }

            destroyRecognizer();
            if (activeCall != null) {
                activeCall.reject("Replaced by new voice listen request");
                activeCall = null;
            }
            activeCall = call;

            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
            speechRecognizer.setRecognitionListener(new RecognitionListener() {
                @Override
                public void onReadyForSpeech(Bundle params) {}

                @Override
                public void onBeginningOfSpeech() {}

                @Override
                public void onRmsChanged(float rmsdB) {}

                @Override
                public void onBufferReceived(byte[] buffer) {}

                @Override
                public void onEndOfSpeech() {}

                @Override
                public void onError(int error) {
                    PluginCall pending = activeCall;
                    activeCall = null;
                    destroyRecognizer();
                    if (pending != null) {
                        pending.reject(mapSpeechError(error));
                    }
                }

                @Override
                public void onResults(Bundle results) {
                    PluginCall pending = activeCall;
                    activeCall = null;
                    ArrayList<String> matches = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    destroyRecognizer();
                    if (pending != null) {
                        if (matches != null && !matches.isEmpty()) {
                            JSObject ret = new JSObject();
                            ret.put("transcript", matches.get(0));
                            pending.resolve(ret);
                        } else {
                            pending.reject("No speech recognized");
                        }
                    }
                }

                @Override
                public void onPartialResults(Bundle partialResults) {}

                @Override
                public void onEvent(int eventType, Bundle params) {}
            });

            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, Locale.getDefault().toString());
            intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3);
            intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false);

            speechRecognizer.startListening(intent);
        });
    }

    private void destroyRecognizer() {
        if (speechRecognizer != null) {
            try {
                speechRecognizer.cancel();
                speechRecognizer.destroy();
            } catch (Exception ignored) {
            }
            speechRecognizer = null;
        }
    }

    private String mapSpeechError(int error) {
        switch (error) {
            case SpeechRecognizer.ERROR_AUDIO:
                return "Audio recording error";
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                return "Microphone permission denied";
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
                return "Speech service network unavailable";
            case SpeechRecognizer.ERROR_NO_MATCH:
                return "Did not catch a command";
            case SpeechRecognizer.ERROR_RECOGNIZER_BUSY:
                return "Speech recognizer busy";
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                return "No speech detected";
            default:
                return "Voice recognition failed (" + error + ")";
        }
    }

    @Override
    protected void handleOnDestroy() {
        mainHandler.post(this::destroyRecognizer);
        super.handleOnDestroy();
    }
}
