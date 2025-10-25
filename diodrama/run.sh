pushd dist/

rm -f *
ln -s ../assets/ .

popd

# parcel index.html --no-cache
parcel index.html

