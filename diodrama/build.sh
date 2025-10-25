pushd dist/

rm -f *
ln -s ../assets/ .

cp ../favicon.ico .

popd

parcel build index.html
