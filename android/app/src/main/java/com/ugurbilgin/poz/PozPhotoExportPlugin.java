package com.ugurbilgin.poz;

import android.Manifest;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.UUID;

@CapacitorPlugin(name = "PozPhotoExport", permissions = {
    @Permission(alias = "legacyPhotoWrite", strings = { Manifest.permission.WRITE_EXTERNAL_STORAGE })
})
public class PozPhotoExportPlugin extends Plugin {
    private static final String JPEG_PREFIX = "data:image/jpeg;base64,";
    private static final int MAX_ENCODED_SIZE = 24_000_000;

    @PluginMethod
    public void requestAddPermission(PluginCall call) {
        if (canAdd()) {
            call.resolve(new JSObject().put("granted", true));
        } else {
            requestPermissionForAlias("legacyPhotoWrite", call, "addPermissionResult");
        }
    }

    @PermissionCallback
    private void addPermissionResult(PluginCall call) {
        call.resolve(new JSObject().put("granted", canAdd()));
    }

    private boolean canAdd() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
            || getPermissionState("legacyPhotoWrite") == PermissionState.GRANTED;
    }

    @PluginMethod
    public void save(PluginCall call) {
        if (!canAdd()) {
            if (Boolean.TRUE.equals(call.getBoolean("allowPrompt", true))) {
                requestPermissionForAlias("legacyPhotoWrite", call, "finishSaveAfterPermission");
            } else {
                call.reject("Photo add permission is not granted.", "PHOTO_PERMISSION");
            }
            return;
        }
        addImage(call);
    }

    @PermissionCallback
    private void finishSaveAfterPermission(PluginCall call) {
        if (canAdd()) addImage(call);
        else call.reject("Photo add permission is not granted.", "PHOTO_PERMISSION");
    }

    private void addImage(PluginCall call) {
        ContentResolver resolver = getContext().getContentResolver();
        Uri inserted = null;
        try {
            byte[] picture = decodeJpeg(call);
            String name = "Pozora-" + UUID.randomUUID() + ".jpg";
            ContentValues values = new ContentValues();
            values.put(MediaStore.Images.Media.DISPLAY_NAME, name);
            values.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Pozora");
                values.put(MediaStore.Images.Media.IS_PENDING, 1);
            }
            inserted = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
            if (inserted == null) throw new IOException("MediaStore insert returned no URI");
            try (OutputStream stream = resolver.openOutputStream(inserted)) {
                if (stream == null) throw new IOException("MediaStore returned no stream");
                stream.write(picture);
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues ready = new ContentValues();
                ready.put(MediaStore.Images.Media.IS_PENDING, 0);
                if (resolver.update(inserted, ready, null, null) != 1) throw new IOException("Gallery commit failed");
            }
            call.resolve();
        } catch (Exception error) {
            if (inserted != null) {
                try { resolver.delete(inserted, null, null); } catch (RuntimeException ignored) {}
            }
            call.reject("Could not save to gallery.", "SAVE_FAILED", error);
        }
    }

    @PluginMethod
    public void share(PluginCall call) {
        try {
            byte[] picture = decodeJpeg(call);
            File directory = new File(getContext().getCacheDir(), "pozora-share");
            if (!directory.isDirectory() && !directory.mkdirs()) throw new IOException("Cannot create share cache");
            File[] previous = directory.listFiles();
            if (previous != null) {
                for (File file : previous) {
                    if (file.isFile() && file.lastModified() < System.currentTimeMillis() - 86_400_000L) file.delete();
                }
            }
            File output = new File(directory, "Pozora-" + UUID.randomUUID() + ".jpg");
            try (OutputStream stream = new FileOutputStream(output)) { stream.write(picture); }
            final Uri image = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", output);
            final Intent intent = new Intent(Intent.ACTION_SEND).setType("image/jpeg")
                .putExtra(Intent.EXTRA_STREAM, image).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            intent.setClipData(ClipData.newRawUri("Pozora photo", image));
            getActivity().runOnUiThread(() -> {
                try {
                    getActivity().startActivity(Intent.createChooser(intent, "Pozora"));
                    call.resolve(new JSObject().put("opened", true));
                } catch (RuntimeException error) {
                    call.reject("Could not open the share sheet.", "SHARE_FAILED", error);
                }
            });
        } catch (Exception error) {
            call.reject("Could not prepare photo sharing.", "SHARE_FAILED", error);
        }
    }

    private static byte[] decodeJpeg(PluginCall call) {
        String data = call.getString("dataUrl", "");
        if (!data.startsWith(JPEG_PREFIX) || data.length() > MAX_ENCODED_SIZE) {
            throw new IllegalArgumentException("Unsupported image");
        }
        byte[] bytes = Base64.decode(data.substring(JPEG_PREFIX.length()), Base64.DEFAULT);
        if (bytes.length < 3 || (bytes[0] & 255) != 255 || (bytes[1] & 255) != 216 || (bytes[2] & 255) != 255) {
            throw new IllegalArgumentException("Invalid JPEG");
        }
        return bytes;
    }
}
