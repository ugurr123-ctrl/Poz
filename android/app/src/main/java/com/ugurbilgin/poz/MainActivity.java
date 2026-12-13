package com.ugurbilgin.poz;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PozPhotoExportPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
