import React, { useRef, useState, useEffect } from 'react';
import { View, Text, Button, Image, StyleSheet } from 'react-native';
import { Camera } from 'expo-camera';
import * as Location from 'expo-location';

const BACKEND_URL = 'http://127.0.0.1:5000'; // CHANGE to your backend URL (eg. https://your-backend)

export default function App() {
  const camRef = useRef(null);
  const [hasCamera, setHasCamera] = useState(null);
  const [photoUri, setPhotoUri] = useState(null);
  const [location, setLocation] = useState(null);

  useEffect(() => {
    (async () => {
      const cam = await Camera.requestCameraPermissionsAsync();
      setHasCamera(cam.status === 'granted');
      const loc = await Location.requestForegroundPermissionsAsync();
      if (loc.status === 'granted'){
        const pos = await Location.getCurrentPositionAsync({});
        setLocation(pos.coords);
      }
    })();
  }, []);

  const takePicture = async () => {
    if (!camRef.current) return;
    const photo = await camRef.current.takePictureAsync({ quality: 0.6 });
    setPhotoUri(photo.uri);
    const pos = await Location.getCurrentPositionAsync({});
    setLocation(pos.coords);
  };

  const upload = async () => {
    if (!photoUri || !location) return alert('Capture photo and ensure location is available');
    const form = new FormData();
    form.append('file', { uri: photoUri, name: 'pothole.jpg', type: 'image/jpeg' });
    form.append('lat', String(location.latitude));
    form.append('lon', String(location.longitude));
    try{
      const res = await fetch(BACKEND_URL + '/upload', { method: 'POST', body: form });
      const j = await res.json();
      alert(JSON.stringify(j));
    }catch(e){
      alert('Upload failed: ' + e.message);
    }
  };

  if (hasCamera === null) return <View><Text>Requesting permissions...</Text></View>;
  if (!hasCamera) return <View><Text>No camera access</Text></View>;

  return (
    <View style={{flex:1}}>
      <Camera style={{flex:1}} ref={camRef} />
      <View style={{padding:8}}>
        <Button title="Capture" onPress={takePicture} />
        {photoUri && <Image source={{ uri: photoUri }} style={{ width:200, height:120, marginTop:8 }} />}
        <Button title="Upload" onPress={upload} />
        {location && <Text>Lat: {location.latitude} Lon: {location.longitude}</Text>}
      </View>
    </View>
  );
}
