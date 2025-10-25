./build.sh

pushd dist

rm *.map

aws s3 sync --delete . s3://fight-board  --acl public-read

popd
