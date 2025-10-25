./build.sh

pushd dist

rm *.map

aws s3 sync --delete . s3://bucketname  --acl public-read

popd
